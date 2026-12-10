import { Consumption } from '../../models/consumption';
import { Invoice } from '../../models/invoice';
import status from 'http-status';
import { ErrorPrefix, ErrorTypes } from '../../../types/error';
import { checkParam, handleCatchError } from '../../utils/api';
import { Types } from 'mongoose';

export default defineEventHandler(async (event) => {
    try {
        const id = checkParam(event, 'id');
        const body = await readBody(event);

        const consumption = await Consumption.findById(id)
            .populate('resident')
            .populate({
                path: 'billingPeriod',
                populate: {
                    path: 'priceList',
                },
            });

        if (!consumption) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        const existingInvoice = await Invoice.findOne({
            consumption: new Types.ObjectId(id),
        });

        if (existingInvoice) {
            throw new Error(ErrorTypes[status.CONFLICT]);
        }

        const resident = consumption.resident as any;
        const billingPeriod = consumption.billingPeriod as any;

        if (!resident || !billingPeriod) {
            throw new Error(ErrorTypes[status.NOT_FOUND]);
        }

        if (billingPeriod.isClosed) {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        let m3Calculated = 0;
        const updateData: Record<string, any> = {};

        if (resident.hasWater) {
            const startStateM3 = 'startStateM3' in body ? body.startStateM3 : consumption.startStateM3;

            const endStateM3 = 'endStateM3' in body ? body.endStateM3 : consumption.endStateM3;

            if (startStateM3 == null || startStateM3 < 0) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }

            if (endStateM3 != null && endStateM3 < startStateM3) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }

            if (endStateM3 != null) {
                m3Calculated = endStateM3 - startStateM3;
            }

            updateData.startStateM3 = startStateM3;
            updateData.endStateM3 = endStateM3;
        } else if (resident.hasSewage) {
            const peopleCountSnapshot =
                'peopleCountSnapshot' in body ? body.peopleCountSnapshot : consumption.peopleCountSnapshot;

            if (peopleCountSnapshot == null || peopleCountSnapshot <= 0) {
                throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
            }

            const priceList = billingPeriod.priceList;

            if (!priceList) {
                throw new Error(ErrorTypes[status.NOT_FOUND]);
            }

            m3Calculated = peopleCountSnapshot * priceList.sewageM3PerPerson;

            updateData.peopleCountSnapshot = peopleCountSnapshot;
        } else {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        updateData.m3Calculated = m3Calculated;

        const updatedConsumption = await Consumption.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        });

        return {
            updatedConsumption,
            statusCode: status.OK,
        };
    } catch (err) {
        handleCatchError(`${ErrorPrefix.API} Error updating consumption`, err);
    }
});
