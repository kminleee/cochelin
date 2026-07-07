"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const configuration_1 = __importDefault(require("./config/configuration"));
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const places_module_1 = require("./places/places.module");
const courses_module_1 = require("./courses/courses.module");
const tags_module_1 = require("./tags/tags.module");
const saves_module_1 = require("./saves/saves.module");
const search_module_1 = require("./search/search.module");
const discover_module_1 = require("./discover/discover.module");
const recommend_module_1 = require("./recommend/recommend.module");
const taxonomy_module_1 = require("./taxonomy/taxonomy.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true, load: [configuration_1.default] }),
            typeorm_1.TypeOrmModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    type: 'mysql',
                    host: config.get('db.host'),
                    port: config.get('db.port'),
                    username: config.get('db.username'),
                    password: config.get('db.password'),
                    database: config.get('db.database'),
                    autoLoadEntities: true,
                    synchronize: config.get('db.synchronize'),
                    charset: 'utf8mb4',
                    timezone: 'Z',
                }),
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            places_module_1.PlacesModule,
            courses_module_1.CoursesModule,
            tags_module_1.TagsModule,
            saves_module_1.SavesModule,
            search_module_1.SearchModule,
            discover_module_1.DiscoverModule,
            recommend_module_1.RecommendModule,
            taxonomy_module_1.TaxonomyModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
            { provide: core_1.APP_FILTER, useClass: http_exception_filter_1.AllExceptionsFilter },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map