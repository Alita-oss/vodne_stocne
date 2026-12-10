import { Schema, model } from 'mongoose';
import type { Village as VillageType } from '../../types/village';

const villageSchema = new Schema<VillageType>({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    code: {
        type: Number,
        required: true,
        unique: true,
    },
});

export const Village = model<VillageType>('Village', villageSchema);
