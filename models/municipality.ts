import { type CreationOptional, DataTypes, type ForeignKey, type InferAttributes, type InferCreationAttributes, Model } from 'sequelize';
import { sequelizeConnection } from '../db/config';
import { type Package } from './package';

class Municipality extends Model<InferAttributes<Municipality>, InferCreationAttributes<Municipality>> {
	declare id: CreationOptional<number>;
	declare priceCents: number;
    declare municipality: string;
	declare packageId: ForeignKey<Package['id']>;

	declare createdAt?: Date;
	declare updatedAt?: Date;
}

Municipality.init({
	id: {
		type: DataTypes.INTEGER,
		autoIncrement: true,
		primaryKey: true,
	},
	priceCents: {
		type: DataTypes.INTEGER,
		allowNull: false,
	},
    municipality: {
        type: DataTypes.STRING,
		allowNull: false,
    },
	createdAt: {
		type: DataTypes.DATE,
		allowNull: true,
		defaultValue: DataTypes.NOW,
	},
	updatedAt: {
		type: DataTypes.DATE,
		allowNull: true,
		defaultValue: DataTypes.NOW,
	},
}, {
	sequelize: sequelizeConnection,
	timestamps: false,
});

export { Municipality };
