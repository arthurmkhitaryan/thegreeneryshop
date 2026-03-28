import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Types } from 'mongoose';
import { CartService } from '../cart/cart.service';
import { pickI18n } from '../common/utils/i18n';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderDocument, OrderStatus } from './schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    private readonly cartService: CartService,
  ) {}

  async createFromCart(userId: string, dto: CreateOrderDto) {
    const cart = await this.cartService.getCart(userId);
    const rawItems = cart.items as unknown as Array<{
      productId: {
        _id: Types.ObjectId;
        name: unknown;
        price: number;
        images: string[];
        stock: number;
        isActive: boolean;
      };
      quantity: number;
    }>;
    if (!rawItems?.length) {
      throw new BadRequestException('Cart is empty');
    }

    const session: ClientSession = await this.orderModel.db.startSession();
    session.startTransaction();
    try {
      let total = 0;
      const snapshots: Array<{
        productId: Types.ObjectId;
        name: string;
        price: number;
        quantity: number;
        image: string;
      }> = [];

      for (const line of rawItems) {
        const p = line.productId;
        if (!p || !p._id) {
          throw new BadRequestException('Invalid cart line');
        }
        const fresh = await this.productModel
          .findById(p._id)
          .session(session)
          .exec();
        if (!fresh || !fresh.isActive) {
          throw new BadRequestException(`Product unavailable: ${pickI18n(p.name, 'en')}`);
        }
        if (fresh.stock < line.quantity) {
          throw new BadRequestException(`Insufficient stock: ${pickI18n(fresh.name, 'en')}`);
        }
        const lineTotal = fresh.price * line.quantity;
        total += lineTotal;
        snapshots.push({
          productId: fresh._id as Types.ObjectId,
          name: pickI18n(fresh.name, 'en'),
          price: fresh.price,
          quantity: line.quantity,
          image: fresh.images?.[0] ?? '',
        });
        fresh.stock -= line.quantity;
        await fresh.save({ session });
      }

      const [order] = await this.orderModel.create(
        [
          {
            userId: new Types.ObjectId(userId),
            items: snapshots.map((s) => ({
              productId: s.productId,
              name: s.name,
              price: s.price,
              quantity: s.quantity,
              image: s.image,
            })),
            status: OrderStatus.Pending,
            shippingAddress: dto.shippingAddress,
            totalAmount: Math.round(total * 100) / 100,
          },
        ],
        { session },
      );

      await session.commitTransaction();
      await this.cartService.clear(userId);
      const populated = await this.orderModel
        .findById(order._id)
        .populate('userId', 'email name')
        .lean();
      return populated;
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
  }

  async listMine(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const filter = { userId: new Types.ObjectId(userId) };
    const [items, total] = await Promise.all([
      this.orderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.orderModel.countDocuments(filter),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findMineById(userId: string, id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Order not found');
    const o = await this.orderModel
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .lean();
    if (!o) throw new NotFoundException('Order not found');
    return o;
  }

  async listAdmin(page = 1, limit = 24) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.orderModel
        .find()
        .populate('userId', 'email name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.orderModel.countDocuments(),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async setStatus(id: string, status: OrderStatus) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Order not found');
    const o = await this.orderModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .populate('userId', 'email name')
      .lean();
    if (!o) throw new NotFoundException('Order not found');
    return o;
  }

  async stats() {
    const [totalOrders, pending, revenueAgg] = await Promise.all([
      this.orderModel.countDocuments(),
      this.orderModel.countDocuments({ status: OrderStatus.Pending }),
      this.orderModel.aggregate<{ _id: null; total: number }>([
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);
    const revenue = revenueAgg[0]?.total ?? 0;
    return { totalOrders, pendingOrders: pending, revenue: Math.round(revenue * 100) / 100 };
  }
}
