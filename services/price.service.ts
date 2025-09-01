import { Package } from '../models/package';
import { Price } from '../models/price';
import { Municipality } from '../models/municipality';
import { getOptionsForBasePackage, getOptionsPriceHistory, groupByMunicipality } from './price.helpers';

export default {
    async getPriceHistory(pack: Package, date: Date, municipality?: string) {
        const options = getOptionsPriceHistory(pack, date, municipality);
        const history = await Price.findAll(options);
        const municipalities = await Municipality.findAll(options);
        const optionsForBase = getOptionsForBasePackage(pack, date);
        const actualPackage = !municipality ? await Package.findAll(optionsForBase) : [];
        const allPrices: (Price | Municipality | Package)[] = [...history, ...municipalities, ...actualPackage];
       
        return groupByMunicipality(allPrices);
    },
}