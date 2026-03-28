import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { OrdersModule } from '../orders/orders.module';
import { ProductsModule } from '../products/products.module';
import { UsersModule } from '../users/users.module';
import { AdminCategoriesController } from './admin-categories.controller';
import { AdminDashboardController } from './admin-dashboard.controller';
import { AdminOrdersController } from './admin-orders.controller';
import { AdminProductsController } from './admin-products.controller';
import { AdminUploadController } from './admin-upload.controller';
import { AdminUsersController } from './admin-users.controller';

@Module({
  imports: [UsersModule, CategoriesModule, ProductsModule, OrdersModule],
  controllers: [
    AdminDashboardController,
    AdminCategoriesController,
    AdminProductsController,
    AdminOrdersController,
    AdminUsersController,
    AdminUploadController,
  ],
})
export class AdminModule {}
