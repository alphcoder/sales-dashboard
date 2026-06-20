import { Controller, Get, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  getSummary(@Query('dateFrom') dateFrom?: string, @Query('dateTo') dateTo?: string) {
    return this.analyticsService.getSalesSummary(dateFrom, dateTo);
  }

  @Get('revenue')
  getRevenue(@Query('days') days?: string) {
    return this.analyticsService.getRevenueByDay(days ? parseInt(days) : 30);
  }

  @Get('top-products')
  getTopProducts(@Query('limit') limit?: string) {
    return this.analyticsService.getTopProducts(limit ? parseInt(limit) : 10);
  }

  @Get('orders-by-status')
  getOrdersByStatus() {
    return this.analyticsService.getOrdersByStatus();
  }

  @Get('sales-by-category')
  getSalesByCategory() {
    return this.analyticsService.getSalesByCategory();
  }
}
