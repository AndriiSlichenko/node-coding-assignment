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

export const groupByMunicipality = (rawArray: any[]) => {
    const array: ItemType[] = rawArray.map((item: any) => ({
        municipality: item?.municipality ?? undefined,
        priceCents: item?.priceCents,
    }));

    return (array as ItemType[]).reduce((acc, item) => {
        const { municipality, priceCents } = item;

        if (municipality && typeof municipality !== undefined) {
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
    }, {} as Record<string, number[]>)
};