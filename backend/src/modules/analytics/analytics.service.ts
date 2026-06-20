import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../orders/order.entity';
import { Product } from '../products/product.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async getSalesSummary(dateFrom?: string, dateTo?: string) {
    const qb = this.orderRepo
      .createQueryBuilder('o')
      .select('COUNT(o.id)', 'totalOrders')
      .addSelect('SUM(o.total)', 'totalRevenue')
      .addSelect('AVG(o.total)', 'avgOrderValue')
      .where("o.status != 'cancelled'");

    if (dateFrom && dateTo) {
      qb.andWhere('o.createdAt BETWEEN :dateFrom AND :dateTo', { dateFrom, dateTo });
    }

    return qb.getRawOne();
  }

  async getRevenueByDay(days: number = 30) {
    return this.orderRepo.query(`
      SELECT
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(total) as revenue
      FROM orders
      WHERE status != 'cancelled'
        AND created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `);
  }

  async getTopProducts(limit: number = 10) {
    return this.orderRepo.query(`
      SELECT
        p.id,
        p.name,
        p.sku,
        SUM(oi.quantity) as total_sold,
        SUM(oi.quantity * oi.unit_price) as revenue
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status != 'cancelled'
      GROUP BY p.id, p.name, p.sku
      ORDER BY revenue DESC
      LIMIT $1
    `, [limit]);
  }

  async getOrdersByStatus() {
    return this.orderRepo
      .createQueryBuilder('o')
      .select('o.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('o.status')
      .getRawMany();
  }

  async getSalesByCategory() {
    return this.orderRepo.query(`
      SELECT
        p.category,
        COUNT(DISTINCT o.id) as orders,
        SUM(oi.quantity) as items_sold,
        SUM(oi.quantity * oi.unit_price) as revenue
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status != 'cancelled'
        AND p.category IS NOT NULL
      GROUP BY p.category
      ORDER BY revenue DESC
    `);
  }
}
