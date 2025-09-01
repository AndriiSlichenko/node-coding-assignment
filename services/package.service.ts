import { sequelizeConnection } from '../db/config'
import { Package } from '../models/package';
import { Price } from '../models/price';
import { Municipality } from '../models/municipality';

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
        // TODO: if updating price for municipality -> update or create in model municipality and add history if municipality is updated
        try {
            const newPackage = await sequelizeConnection.transaction(async t => {

                // try to get municipality 
                if (municipality) {
                    const foundMunicipality = await Municipality.findOne({ where: { packageId: pack.id, municipality } });

                    if (!foundMunicipality) {
                        // create municipality
                        await Municipality.create({
                            packageId: pack.id,
                            priceCents: newPriceCents,
                            municipality,
                        }, { transaction: t });
                    } else {
                        //add to history and update municipality
                        await Price.create({
                            packageId: pack.id,
                            priceCents: foundMunicipality.priceCents,
                            municipality,
                        }, { transaction: t });

                        foundMunicipality.priceCents = newPriceCents;
                        foundMunicipality.save({ transaction: t });
                    }
                } else {
                    // add to history
                    await Price.create({
                        packageId: pack.id,
                        priceCents: pack.priceCents,
                    }, { transaction: t });

                    // update existed package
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

        if (!foundPackage) {
            return null;
        }

        return foundPackage.priceCents;
    },
};
