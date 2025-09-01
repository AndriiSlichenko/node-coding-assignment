import { sequelizeConnection } from '../../db/config';
import { Package } from '../../models/package';
import PackageService from '../../services/package.service';
import PriceService from '../../services/price.service';

describe('PriceService', () => {
    // Set the db object to a variable which can be accessed throughout the whole test file
    const db = sequelizeConnection;

    // Before any tests run, clear the DB and run migrations with Sequelize sync()
    beforeEach(async () => {
        await db.sync({ force: true });
    });

    afterAll(async () => {
        await db.close();
    });

    it('Returns the pricing history for the provided year and package', async () => {
        const basic = await Package.create({ name: 'basic', priceCents: 20_00 });
        const date = new Date();

        // These should NOT be included
        date.setFullYear(2019);
        await PackageService.updatePackagePrice(basic, 20_00, 'Göteborg', date);
        await PackageService.updatePackagePrice(basic, 30_00, 'Stockholm', date);

        date.setFullYear(2020);
        await PackageService.updatePackagePrice(basic, 30_00, 'Göteborg', date);
        await PackageService.updatePackagePrice(basic, 40_00, 'Stockholm', date);
        await PackageService.updatePackagePrice(basic, 100_00, 'Stockholm', date);

        const response = await PriceService.getPriceHistory(basic, date);

        expect(response).toStrictEqual({
            Göteborg: [30_00],
            Stockholm: [40_00, 100_00],
            without_municipality: [20_00],
        });
    });

    it('Supports filtering on municipality with provided year and package', async () => {
        const basic = await Package.create({ name: 'basic', priceCents: 20_00 });
        const date = new Date();

        date.setFullYear(2019);
        await PackageService.updatePackagePrice(basic, 20_00, 'Göteborg', date);
        await PackageService.updatePackagePrice(basic, 30_00, 'Stockholm', date);

        date.setFullYear(2020);
        await PackageService.updatePackagePrice(basic, 30_00, 'Göteborg', date);
        await PackageService.updatePackagePrice(basic, 40_00, 'Stockholm', date);
        await PackageService.updatePackagePrice(basic, 100_00, 'Stockholm', date);

        const response = await PriceService.getPriceHistory(basic, date, 'Stockholm');

        expect(response).toStrictEqual({
            Stockholm: [40_00, 100_00],
        });
    });

    it('Supports filtering on provided year and package', async () => {
        const basic = await Package.create({ name: 'basic', priceCents: 20_00 });
        const date = new Date();

        date.setFullYear(2019);
        await PackageService.updatePackagePrice(basic, 20_00, undefined, date);
        await PackageService.updatePackagePrice(basic, 30_00, undefined, date);

        date.setFullYear(2020);
        await PackageService.updatePackagePrice(basic, 40_00, undefined, date);
        await PackageService.updatePackagePrice(basic, 50_00, undefined, date);
        await PackageService.updatePackagePrice(basic, 60_00, undefined, date);

        const response = await PriceService.getPriceHistory(basic, date);

        expect(response).toStrictEqual({
            without_municipality: [30_00, 40_00, 50_00, 60_00],
        });
    })
});
