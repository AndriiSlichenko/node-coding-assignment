import { sequelizeConnection } from '../db/config'
import { Package } from '../models/package';
import { Price } from '../models/price';
import { Municipality } from '../models/municipality';
import { createPriceHistory, upsertMunicipality } from './package.helpers';

export default {
    async getAll() {
        return await Package.findAll({
            include: [
                { model: Price, as: 'prices' },
                { model: Municipality, as: 'municipalities' },
            ],
        });
    },
    async updatePackagePrice(pack: Package, newPriceCents: number, municipality?: string, date?: Date) {
        try {
            const newPackage = await sequelizeConnection.transaction(async t => {
                if (municipality) {
                    await upsertMunicipality(t, pack, newPriceCents, municipality, date);
                } else {
                    const { id, priceCents, createdAt } = pack;
                    await createPriceHistory(t, id, priceCents, null, createdAt);

                    pack.priceCents = newPriceCents;
                }

                if (date) {
                    pack.setDataValue('createdAt', date);
                    pack.changed('createdAt', true);  // force Sequelize to treat it as modified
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
