import Sequelize from 'sequelize';
import { sequelizeConnection } from '../db/config'
import { Package } from '../models/package';
import { Price } from '../models/price';
import { Municipality } from '../models/municipality';

const createPriceHistory = async (t: Sequelize.Transaction, packageId: number, priceCents: number, municipality?: string) => {
    await Price.create({ packageId, priceCents, municipality }, { transaction: t });
};

const upsertMunicipality = async (t: Sequelize.Transaction, pack: Package, newPriceCents: number, municipality: string) => {
    const foundMunicipality = await Municipality.findOne({ where: { packageId: pack.id, municipality } });
    const packageId = pack.id;

    if (!foundMunicipality) {
        await Municipality.create({
            packageId,
            priceCents: newPriceCents,
            municipality,
        }, { transaction: t });
    } else {
        await createPriceHistory(t, packageId, foundMunicipality.priceCents, municipality);

        foundMunicipality.priceCents = newPriceCents;
        foundMunicipality.save({ transaction: t });
    }
};

export default {
    async getAll() {
        return await Package.findAll({
            include: [
                { model: Price, as: 'prices' },
                { model: Municipality, as: 'municipalities' },
            ],
        });
    },
    async updatePackagePrice(pack: Package, newPriceCents: number, municipality?: string) {
        try {
            const newPackage = await sequelizeConnection.transaction(async t => {
                if (municipality) {
                    await upsertMunicipality(t, pack, newPriceCents, municipality);
                } else {
                    const { id, priceCents } = pack;
                    await createPriceHistory(t, id, priceCents);

                    pack.priceCents = newPriceCents;
                }

                return pack.save({ transaction: t });
            });

            return newPackage;
        } catch (err: unknown) {
            throw new Error('Error handling the transaction');
        }
    },
    async priceFor(pack: Package, municipality?: string) {
        const packageId = pack.id;
        let foundPackage = null;

        if (!municipality) {
            foundPackage = await Package.findOne({ where: { id: packageId } });
        } else {
            foundPackage = await Municipality.findOne({ where: { packageId, municipality } });
        }

        return foundPackage?.priceCents;
    },
};
