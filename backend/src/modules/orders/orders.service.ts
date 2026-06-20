import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { CreateOrderDto, UpdateOrderStatusDto, OrderQueryDto } from './orders.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly itemRepo: Repository<OrderItem>,
  ) {}

  async findAll(query: OrderQueryDto) {
    const { page = 1, limit = 20, status, dateFrom, dateTo } = query;

    const qb = this.orderRepo
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.items', 'items')
      .leftJoinAndSelect('items.product', 'product');

    if (status) {
      qb.andWhere('o.status = :status', { status });
    }
    if (dateFrom && dateTo) {
      qb.andWhere('o.createdAt BETWEEN :dateFrom AND :dateTo', { dateFrom, dateTo });
    }

    qb.orderBy('o.createdAt', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['items', 'items.product'],
    });
    if (!order) throw new NotFoundException(`Order #${id} not found`);
    return order;
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    const orderNumber = `ORD-${Date.now()}`;
    const total = dto.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    const order = this.orderRepo.create({
      orderNumber,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      total,
      items: dto.items.map((item) =>
        this.itemRepo.create({
          product: { id: item.productId } as any,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }),
      ),
    });

    return this.orderRepo.save(order);
  }

  async updateStatus(id: number, dto: UpdateOrderStatusDto): Promise<Order> {
    await this.findOne(id);
    await this.orderRepo.update(id, { status: dto.status });
    return this.findOne(id);
  }
}
