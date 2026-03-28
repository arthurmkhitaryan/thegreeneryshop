import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { CategoriesService } from '../categories/categories.service';
import { ProductsService } from '../products/products.service';
import { UsersService } from '../users/users.service';

const en = (s: string) => ({ en: s, ru: '', hy: '' });

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly categoriesService: CategoriesService,
    private readonly productsService: ProductsService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      const admin = await this.usersService.findByEmail('admin@plantshop.local');
      if (!admin) {
        await this.usersService.create(
          'admin@plantshop.local',
          'Admin123456',
          'Admin',
          Role.Admin,
        );
        this.logger.log('Seeded admin user admin@plantshop.local / Admin123456');
      }

      const catCount = await this.categoriesService.count();
      if (catCount === 0) {
        const foliage = await this.categoriesService.create({
          name: en('Foliage'),
          slug: 'foliage',
          description: en('Large-leaf statement plants for bright spaces.'),
        });
        const succulents = await this.categoriesService.create({
          name: en('Succulents'),
          slug: 'succulents',
          description: en('Drought-tolerant companions.'),
        });
        const rare = await this.categoriesService.create({
          name: en('Rare finds'),
          slug: 'rare-finds',
          description: en('Limited collector varieties.'),
        });

        await this.productsService.create({
          name: en('Fiddle Leaf Fig'),
          slug: 'fiddle-leaf-fig',
          description: en(
            'A sculptural favorite with broad, glossy leaves. Loves bright indirect light.',
          ),
          price: 89.99,
          images: [
            '/stitch/photos/photo-049.jpg',
            '/stitch/photos/photo-050.jpg',
            '/stitch/photos/photo-051.jpg',
          ],
          categoryId: foliage._id.toString(),
          stock: 14,
          isActive: true,
        });
        await this.productsService.create({
          name: en('Monstera Deliciosa'),
          slug: 'monstera-deliciosa',
          description: en('Iconic split leaves; easy-going and fast-growing.'),
          price: 64.5,
          images: ['/stitch/photos/photo-006.jpg'],
          categoryId: foliage._id.toString(),
          stock: 22,
          isActive: true,
        });
        await this.productsService.create({
          name: en('Snake Plant'),
          slug: 'snake-plant',
          description: en('Architectural vertical leaves; extremely forgiving.'),
          price: 32,
          images: ['/stitch/photos/photo-041.jpg'],
          categoryId: succulents._id.toString(),
          stock: 40,
          isActive: true,
        });
        await this.productsService.create({
          name: en('String of Pearls'),
          slug: 'string-of-pearls',
          description: en('Trailing succulent beads for shelves and hanging planters.'),
          price: 24.99,
          images: ['/stitch/photos/photo-036.jpg'],
          categoryId: succulents._id.toString(),
          stock: 18,
          isActive: true,
        });
        await this.productsService.create({
          name: en('Pink Princess Philodendron'),
          slug: 'pink-princess-philodendron',
          description: en('Variegated pink and emerald foliage for collectors.'),
          price: 120,
          images: ['/stitch/photos/photo-043.jpg'],
          categoryId: rare._id.toString(),
          stock: 6,
          isActive: true,
        });

        this.logger.log('Seeded categories and demo products');
      }

      const filled = await this.productsService.backfillStitchImagesWhereEmpty();
      if (filled > 0) {
        this.logger.log(
          `Assigned Stitch preview images to ${filled} product(s) without photos`,
        );
      }

      const upgraded = await this.productsService.upgradeLegacyStitchPngImages();
      if (upgraded > 0) {
        this.logger.log(`Upgraded ${upgraded} product(s) from Stitch PNG previews to photo JPGs`);
      }
    } catch (e) {
      this.logger.warn(`Seed skipped: ${(e as Error).message}`);
    }
  }
}
