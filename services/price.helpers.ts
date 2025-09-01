import { Package } from '../models/package';
import { Op } from 'sequelize';

const getCreatedAtRangesByDateYear = (date: Date) => {
    const dateObject = new Date(date);
    const year = dateObject.getFullYear();

    return {
        [Op.gte]: new Date(`${year}-01-01`),
        [Op.lt]: new Date(`${year + 1}-01-01`),
    }
};

export const getOptionsPriceHistory = (pack: Package, date: Date, municipality?: string) => {
    const attributes = ['municipality', 'priceCents'];
    const where = {
        packageId: pack.id,
        createdAt: getCreatedAtRangesByDateYear(date),
        ...(municipality && { municipality }),
    };

    return { attributes, raw: true, where };
};

export const getOptionsForBasePackage = (pack: Package, date: Date) => ({
    attributes: ['priceCents'],
    raw: true,
    where: {
        id: pack.id,
        createdAt: getCreatedAtRangesByDateYear(date),
    },
});

interface ItemType {
    municipality?: string | undefined,
    priceCents: number,
};

export const groupByMunicipality = (array: ItemType[]) => array.reduce((acc, item) => {
    const municipality = item?.municipality;
    const priceCents = item.priceCents;

    if (municipality) {
        if (!acc[municipality]) {
            acc[municipality] = [];
        }
        acc[municipality].push(priceCents);
    } else {
        if (!acc.without_municipality) {
            acc.without_municipality = [];
        }
        acc.without_municipality.push(priceCents);
    }

    return acc;
}, {} as Record<string, number[]>);