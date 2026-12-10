import { Invoice } from '../../models/invoice';
import { Consumption } from '../../models/consumption';
import { Counter } from '../../models/counter';
import status from 'http-status';
import { ErrorPrefix, ErrorTypes } from '../../../types/error';
import { handleCatchError } from '../../utils/api';
import { Types } from 'mongoose';

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);

        if (!body.consumption) {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        const consumption = await Consumption.findById(body.consumption)
            .populate({
                path: 'resident',
                populate: {
                    path: 'village',
                },
            })
            .populate({
                path: 'billingPeriod',
                populate: {
                    path: 'priceList',
                },
            });

        if (!consumption) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        const resident = consumption.resident as any;
        const billingPeriod = consumption.billingPeriod as any;

        if (!resident || !billingPeriod) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        const village = resident.village;
        const priceList = billingPeriod.priceList;

        if (!village || !priceList) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        const existingInvoice = await Invoice.findOne({
            consumption: body.consumption,
        });

        if (existingInvoice) {
            throw new Error(ErrorTypes[status.CONFLICT]);
        }

        if (!resident.hasWater && !resident.hasSewage) {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        if (resident.hasWater) {
            if (
                consumption.startStateM3 == null ||
                consumption.endStateM3 == null ||
                consumption.endStateM3 < consumption.startStateM3
            ) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }
        }

        if (resident.hasSewage && !resident.hasWater) {
            if (consumption.peopleCountSnapshot == null || consumption.peopleCountSnapshot <= 0) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }
        }

        const villageCode = village.code;
        const houseNumber = String(resident.streetNumber).padStart(5, '0');

        const vsWater = resident.hasWater ? `2310${villageCode}${houseNumber}` : undefined;

        const vsSewage = resident.hasSewage ? `2321${villageCode}${houseNumber}` : undefined;

        const vatRate = priceList.vatPercentage / 100;

        let water;
        let sewage;

        if (resident.hasWater) {
            const waterBase = Math.round(consumption.m3Calculated * priceList.waterPricePerM3 * 100) / 100;

            const waterVat = Math.round(waterBase * vatRate * 100) / 100;
            const waterTotal = Math.round((waterBase + waterVat) * 100) / 100;

            water = {
                baseAmount: waterBase,
                vatAmount: waterVat,
                totalAmount: waterTotal,
                roundedTotalAmount: Math.round(waterTotal),
                isPaid: false,
            };
        }

        if (resident.hasSewage) {
            let sewageM3: number;

            if (resident.hasWater) {
                sewageM3 = consumption.m3Calculated;
            } else {
                sewageM3 = (consumption.peopleCountSnapshot ?? 0) * priceList.sewageM3PerPerson;
            }

            const sewageBase = Math.round(sewageM3 * priceList.sewagePricePerM3 * 100) / 100;

            const sewageVat = Math.round(sewageBase * vatRate * 100) / 100;
            const sewageTotal = Math.round((sewageBase + sewageVat) * 100) / 100;

            sewage = {
                baseAmount: sewageBase,
                vatAmount: sewageVat,
                totalAmount: sewageTotal,
                roundedTotalAmount: Math.round(sewageTotal),
                isPaid: false,
            };
        }

        const counter = await Counter.findByIdAndUpdate('invoice', { $inc: { sequence: 1 } }, { new: true });

        if (!counter) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        const invoiceNumber = counter.sequence;

        const invoice = await Invoice.create({
            invoiceNumber,
            issuedAt: new Date(),

            water,
            sewage,

            vsWater,
            vsSewage,

            residentSnapshot: {
                degree: resident.degree,
                firstName: resident.firstName,
                lastName: resident.lastName,
                streetNumber: resident.streetNumber,
                postalCode: resident.postalCode,
                villageName: village.name,
            },

            billingPeriodSnapshot: {
                dateFrom: billingPeriod.dateFrom,
                dateTo: billingPeriod.dateTo,
            },

            consumptionSnapshot: {
                waterMeterNumber: resident.waterMeterNumber,
                startStateM3: consumption.startStateM3,
                endStateM3: consumption.endStateM3,
                m3Calculated: consumption.m3Calculated,
                peopleCountSnapshot: consumption.peopleCountSnapshot,
            },

            priceListSnapshot: {
                waterPricePerM3: priceList.waterPricePerM3,
                sewagePricePerM3: priceList.sewagePricePerM3,
                sewageM3PerPerson: priceList.sewageM3PerPerson,
                vatPercentage: priceList.vatPercentage,
            },

            consumption: new Types.ObjectId(String(consumption._id)),
            billingPeriod: new Types.ObjectId(String(billingPeriod._id)),
        });

        return {
            invoice,
            statusCode: status.CREATED,
        };
    } catch (err) {
        handleCatchError(`${ErrorPrefix.API} Error creating new invoice`, err);
    }
});
