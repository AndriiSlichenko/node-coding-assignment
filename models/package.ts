import { type Association, type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model, type NonAttribute } from 'sequelize';
import { sequelizeConnection } from '../db/config';
import { Price } from './price';
import { Municipality } from './municipality';

class Package extends Model<InferAttributes<Package>, InferCreationAttributes<Package>> {
	declare static associations: {
		prices: Association<Package, Price>;
		municipalities: Association<Package, Municipality>;
	};

	declare id: CreationOptional<number>;
	declare name: string;
	declare priceCents: number;
	declare prices?: NonAttribute<Price[]>;
	declare municipalities?: NonAttribute<Municipality[]>;

	declare createdAt?: Date;
	declare updatedAt: CreationOptional<Date>;
}

Package.init({
	id: {
		type: DataTypes.INTEGER.UNSIGNED,
		autoIncrement: true,
		primaryKey: true,
	},
	name: {
		type: DataTypes.STRING,
		allowNull: false,
		unique: true,
	},
	priceCents: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0,
	},
	createdAt: {
		type: DataTypes.DATE,
		allowNull: true,
		defaultValue: DataTypes.NOW,
	},
	updatedAt: DataTypes.DATE,
}, {
	sequelize: sequelizeConnection,
});

Package.hasMany(Price, {
	sourceKey: 'id',
	foreignKey: 'packageId',
	as: 'prices',
});

Package.hasMany(Municipality, {
	sourceKey: 'id',
	foreignKey: 'packageId',
	as: 'municipalities',
});

export { Package };
