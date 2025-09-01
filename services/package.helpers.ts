import Sequelize from 'sequelize';
import { Package } from '../models/package';
import { Price } from '../models/price';
import { Municipality } from '../models/municipality';

export const createPriceHistory = async (
    t: Sequelize.Transaction,
    packageId: number,
    priceCents: number,
    municipality?: string | null,
    createdAt?: Date,
) => {
    await Price.create({
        packageId,
        priceCents,
        ...(municipality && { municipality }),
        ...(createdAt && { createdAt }),
    }, { transaction: t });
};

export const upsertMunicipality = async (
    t: Sequelize.Transaction,
    pack: Package,
    newPriceCents: number,
    municipality: string,
    createdAt?: Date,
) => {
    const foundMunicipality = await Municipality.findOne({ where: { packageId: pack.id, municipality } });
    const packageId = pack.id;

    if (!foundMunicipality) {
        await Municipality.create({
            packageId,
            priceCents: newPriceCents,
            municipality,
            ...(createdAt && { createdAt }),
        }, { transaction: t });
    } else {
        await createPriceHistory(t, packageId, foundMunicipality.priceCents, municipality, foundMunicipality.createdAt);

        foundMunicipality.priceCents = newPriceCents;

        if (createdAt) {
            foundMunicipality.createdAt = createdAt;
        }

        foundMunicipality.save({ transaction: t });
    }
};