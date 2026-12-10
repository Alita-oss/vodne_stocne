import { Consumption } from '../../models/consumption';
import { Invoice } from '../../models/invoice';
import { Types } from 'mongoose';
import status from 'http-status';
import { ErrorPrefix, ErrorTypes } from '../../../types/error';
import { checkParam, handleCatchError } from '../../utils/api';

export default defineEventHandler(async (event) => {
    try {
        const id = checkParam(event, 'id');

        const existingInvoice = await Invoice.findOne({
            consumption: new Types.ObjectId(id),
        });

        if (existingInvoice) {
            throw new Error(ErrorTypes[status.CONFLICT]);
        }

        await Consumption.findByIdAndDelete(id);

        return {
            statusCode: status.OK,
        };
    } catch (err) {
        handleCatchError(`${ErrorPrefix.API} Error deleting consumption`, err);
    }
});
