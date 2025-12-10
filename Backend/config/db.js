import { Sequelize } from "sequelize";
import dbConfig from './databaseconfig.cjs'

const env = process.env.NODE_ENV || 'development'
const dbconf = dbConfig[env] || dbConfig.development;

let sequelize;

if (!dbconf) {
	throw new Error(`Database configuration for environment '${env}' is missing.`);
}

// Support two shapes: a connection URI string or an object with fields
if (typeof dbconf === 'string') {
	sequelize = new Sequelize(dbconf, { logging: false });
} else {
	sequelize = new Sequelize(
		dbconf.database,
		dbconf.username,
		dbconf.password,
		{
			host: dbconf.host,
			port: dbconf.port,
			dialect: dbconf.dialect,
			logging: dbconf.logging || false,
			dialectOptions: dbconf.dialectOptions || {}
		}
	);
}

export { sequelize };
export default sequelize;