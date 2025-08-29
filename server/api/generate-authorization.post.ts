// server/api/generate-authorization.post.ts

import { defineEventHandler, readBody } from 'h3';
import { join, dirname } from 'path';
import { readFileSync } from 'fs';
import puppeteer from 'puppeteer';

const formatNotesForHtml = (text: string | null | undefined): string => {
    if (!text || text.trim() === '') {
        return 'N/A';
    }
    return text.replace(/\n/g, '<br>');
};

export default defineEventHandler(async (event) => {
    try {
        const { client, car, checklist, serviceAdvisorNotes, customerNotes, carImages } = await readBody(event);

        if (!client || !car) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Faltan datos de cliente o vehículo.',
            });
        }

        if (!carImages || carImages.length < 3 || carImages.length > 6) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Se requiere entre 3 y 6 imágenes del vehículo.',
            });
        }

        const __dirname = dirname(new URL(import.meta.url).pathname);

        // LÓGICA PRINCIPAL: Seleccionar la plantilla según el tipo de cliente
        let templatePath;
        let filledHtml;
        const baseTemplatePath = join(process.cwd(), 'server', 'templates');

        // Se asume que el tipo de cliente se diferencia por la presencia del campo 'empresaNombre'
        const isJuridico = !!client.empresaNombre;

        if (isJuridico) {
            templatePath = join(baseTemplatePath, 'authorization-juridico.html');
            const htmlTemplate = readFileSync(templatePath.replace(/^\//, ''), 'utf-8');
            filledHtml = htmlTemplate;

            // Rellenar datos para cliente jurídico
            filledHtml = filledHtml.replace(/{{empresaNombre}}/g, client.empresaNombre ?? 'N/A');
            filledHtml = filledHtml.replace(/{{empresaRtn}}/g, client.empresaRtn ?? 'N/A');
            filledHtml = filledHtml.replace(/{{contactoNombre}}/g, client.contactoNombre ?? 'N/A');
            filledHtml = filledHtml.replace(/{{contactoPuesto}}/g, client.contactoCargo ?? 'N/A');

        } else { // Cliente Natural
            templatePath = join(baseTemplatePath, 'authorization.html');
            const htmlTemplate = readFileSync(templatePath.replace(/^\//, ''), 'utf-8');
            filledHtml = htmlTemplate;

            // Rellenar datos para cliente natural
            filledHtml = filledHtml.replace(/{{clientName}}/g, client.nombre ?? 'N/A');
            filledHtml = filledHtml.replace(/{{clientIdentification}}/g, `${client.tipoDocumento ?? 'N/A'}: ${client.numeroIdentificacion ?? 'N/A'}`);
        }

        // Rellenar los campos comunes a ambos tipos de cliente
        filledHtml = filledHtml.replace(/{{carBrand}}/g, car.marca ?? 'N/A');
        filledHtml = filledHtml.replace(/{{carModel}}/g, car.modelo ?? 'N/A');
        filledHtml = filledHtml.replace(/{{carPlate}}/g, car.placa ?? 'N/A');
        filledHtml = filledHtml.replace(/{{carYear}}/g, car.year?.toString() ?? 'N/A');
        filledHtml = filledHtml.replace(/{{carKilometraje}}/g, car.kilometraje?.toString() ?? 'N/A');
        filledHtml = filledHtml.replace(/{{carTemperature}}/g, `${car.porcentajeTemperatura?.toString() ?? 'N/A'}%`);
        filledHtml = filledHtml.replace(/{{carOil}}/g, `${car.porcentajeAceite?.toString() ?? 'N/A'}%`);
        filledHtml = filledHtml.replace(/{{carFuel}}/g, `${car.porcentajeGasolina?.toString() ?? 'N/A'}%`);
        filledHtml = filledHtml.replace(/{{currentDate}}/g, new Date().toLocaleDateString('es-ES'));

        const advisorNotesFormatted = formatNotesForHtml(serviceAdvisorNotes);
        const customerNotesFormatted = formatNotesForHtml(customerNotes);

        filledHtml = filledHtml.replace(/{{serviceAdvisorNotes}}/g, advisorNotesFormatted);
        filledHtml = filledHtml.replace(/{{customerNotes}}/g, customerNotesFormatted);

        // Lógica para checklist
        let checklistHtml = '';
        if (checklist && Array.isArray(checklist) && checklist.length > 0) {
            checklistHtml += '';
            checklist.forEach(item => {
                // ... (mismo switch case) ...
                let estadoText;
                switch (item.estado) {
                    case 'ok':
                        estadoText = '✔️ Bueno';
                        break;
                    case 'problem':
                        estadoText = '⚠️ Malo';
                        break;
                    case 'missing':
                        estadoText = '❌ Faltante';
                        break;
                    case 'exclamation':
                        estadoText = '🟡 Por Diagnosticar';
                        break;
                    default:
                        estadoText = 'No Chequeado';
                        break;
                }
                checklistHtml += `<li><strong>${item.nombre}:</strong> ${estadoText}</li>`;
            });
            checklistHtml += '</ul>';
        } else {
            checklistHtml = 'No se realizaron chequeos para este vehículo.';
        }

        filledHtml = filledHtml.replace(/{{checklistItems}}/g, checklistHtml);

        // Lógica para imágenes
        let imagesHtml = '';
        if (carImages && Array.isArray(carImages) && carImages.length > 0) {
            imagesHtml += '<div class="images-section">';
            carImages.forEach(imageUrl => {
                imagesHtml += `<img src="${imageUrl}" alt="Imagen del vehículo" class="car-image"/>`;
            });
            imagesHtml += '</div>';
        } else {
            imagesHtml = 'No hay imágenes disponibles.';
        }

        filledHtml = filledHtml.replace(/{{carImages}}/g, imagesHtml);

        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        const page = await browser.newPage();
        await page.setContent(filledHtml, { waitUntil: 'networkidle0' });
        const pdfBuffer = await page.pdf({ format: 'A4' });
        await browser.close();

        event.node.res.setHeader('Content-Type', 'application/pdf');
        event.node.res.setHeader('Content-Disposition', 'attachment; filename="autorizacion.pdf"');
        event.node.res.end(pdfBuffer);

    } catch (error) {
        console.error('Error generando el documento:', error);
        return {
            error: 'Hubo un problema al generar el documento. Por favor, intente de nuevo.',
        };
    }
});
