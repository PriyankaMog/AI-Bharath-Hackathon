/**
 * Analytics Dashboard Component Interfaces
 * Handles usage analytics and reporting for policymakers
 */
import { ExportFormat } from '../types/enums';
import { ReportFilters, UsageReport, Region, CommunityInsights, ExportResult, TimeRange, QueryTrend } from '../types/core';
export interface AnalyticsDashboard {
    generateUsageReport(filters: ReportFilters): Promise<UsageReport>;
    getCommunityInsights(region: Region): Promise<CommunityInsights>;
    exportData(format: ExportFormat, filters: ReportFilters): Promise<ExportResult>;
    getQueryTrends(timeRange: TimeRange): Promise<QueryTrend[]>;
}
//# sourceMappingURL=analytics.d.ts.map