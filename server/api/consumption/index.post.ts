import { Consumption } from '../../models/consumption';
import { Resident } from '../../models/resident';
import { BillingPeriod } from '../../models/billingPeriod';
import status from 'http-status';
import { ErrorPrefix, ErrorTypes } from '../../../types/error';
import { handleCatchError } from '../../utils/api';

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);

        if (body.resident == null || body.billingPeriod == null) {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        const resident = await Resident.findById(body.resident);

        if (!resident) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        const billingPeriod = await BillingPeriod.findById(body.billingPeriod).populate('priceList');

        if (!billingPeriod || billingPeriod.isClosed) {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        const existingConsumption = await Consumption.findOne({
            resident: body.resident,
            billingPeriod: body.billingPeriod,
        });

        if (existingConsumption) {
            throw new Error(ErrorTypes[status.CONFLICT]);
        }

        let m3Calculated = 0;

        if (resident.hasWater) {
            if (body.startStateM3 == null || body.startStateM3 < 0) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }

            if (body.endStateM3 != null && body.endStateM3 < body.startStateM3) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }

            if (body.endStateM3 != null) {
                m3Calculated = body.endStateM3 - body.startStateM3;
            }
        } else if (resident.hasSewage) {
            if (body.peopleCountSnapshot == null || body.peopleCountSnapshot <= 0) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }

            const priceList = billingPeriod.priceList as any;

            m3Calculated = body.peopleCountSnapshot * priceList.sewageM3PerPerson;
        }

        const newConsumption = await Consumption.create({
            startStateM3: resident.hasWater ? body.startStateM3 : undefined,
            endStateM3: resident.hasWater ? body.endStateM3 : undefined,
            peopleCountSnapshot: resident.hasWater ? undefined : body.peopleCountSnapshot,
            m3Calculated,
            resident: body.resident,
            billingPeriod: body.billingPeriod,
        });

        return {
            newConsumption,
            statusCode: status.OK,
        };
    } catch (err) {
        handleCatchError(`${ErrorPrefix.API} Error creating new consumption`, err);
    }
});
