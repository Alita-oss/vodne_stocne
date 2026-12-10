import { PriceList } from '../../models/priceList';
import status from 'http-status';
import { ErrorPrefix, ErrorTypes } from '../../../types/error';
import { handleCatchError } from '../../utils/api';

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);
        if (
            typeof body.waterPricePerM3 !== 'number' ||
            typeof body.sewagePricePerM3 !== 'number' ||
            typeof body.sewageM3PerPerson !== 'number' ||
            typeof body.vatPercentage !== 'number'
        ) {
            throw new Error(ErrorTypes[status.PRECONDITION_FAILED]);
        }

        const newPriceList = await PriceList.create(body);

        return {
            newPriceList,
            statusCode: status.OK,
        };
    } catch (err) {
        handleCatchError(`${ErrorPrefix.API} Error creating new price list`, err);
    }
});
