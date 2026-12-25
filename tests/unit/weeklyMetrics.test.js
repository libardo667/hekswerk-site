import {describe, expect, it, vi} from 'vitest';
import {fetchReport, reportingDays, reportTables, weeklyQuery} from '../../scripts/weekly-metrics.mjs';

describe('weekly metrics report', () => {
  it('uses seven days by default and permits a bounded override', () => {
    expect(reportingDays([])).toBe(7);
    expect(reportingDays(['--days=30'])).toBe(30);
    expect(() => reportingDays(['--days=0'])).toThrow('--days must be a whole number from 1 through 90.');
    expect(() => reportingDays(['--days=91'])).toThrow('--days must be a whole number from 1 through 90.');
    expect(() => reportingDays(['--days=1;DROP TABLE'])).toThrow('--days must be a whole number from 1 through 90.');
  });

  it('queries every active and legacy conversion event with sampling-aware counts', () => {
    const query = weeklyQuery(7);
    for (const event of ['review_view', 'tech_help_view', 'work_view', 'relocation_view', 'contact_cta_click']) {
      expect(query).toContain(`blob1 = '${event}'`);
    }
    expect(query).toContain("blob1 IN ('inquiry_form_started', 'automation_form_started')");
    expect(query).toContain("blob1 IN ('inquiry_form_submitted', 'automation_form_submitted')");
    expect(query).toContain('SUM(if(');
    expect(query).toContain('_sample_interval');
    expect(query).toContain("INTERVAL '7' DAY");
    expect(query).toContain('FORMAT JSON');
  });

  it('builds totals, source rows, and directional ratios across the review and the three other services', () => {
    const report = reportTables(
      [
        {
          source: 'outreach.card',
          review_views: 10,
          tech_help_views: 12,
          work_views: 4,
          relocation_views: 2,
          contact_clicks: 6,
          intake_reaches: 4,
          successful_inquiries: 2,
        },
        {
          source: 'direct',
          review_views: 12,
          tech_help_views: 0,
          work_views: 2,
          relocation_views: 0,
          contact_clicks: 4,
          intake_reaches: 1,
          successful_inquiries: 0,
        },
      ],
      7,
    );
    expect(report.totals).toEqual([
      {
        'Review views': 22,
        'Tech help views': 12,
        'Work views': 6,
        'Relocation views': 2,
        'Contact clicks': 10,
        'Intake reached': 5,
        'Successful inquiries': 2,
      },
    ]);
    expect(report.rates).toEqual([
      {'Offer to contact': '23.8%', 'Contact to intake': '50.0%', 'Intake to success': '40.0%'},
    ]);
  });

  it('keeps credentials in request configuration and out of errors', async () => {
    const request = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({data: []}), {status: 200, headers: {'Content-Type': 'application/json'}}),
      );
    await fetchReport({
      days: 7,
      environment: {CLOUDFLARE_ACCOUNT_ID: 'account-id', CLOUDFLARE_ANALYTICS_TOKEN: 'secret-token'},
      fetchImplementation: request,
    });
    expect(request).toHaveBeenCalledWith(
      'https://api.cloudflare.com/client/v4/accounts/account-id/analytics_engine/sql',
      expect.objectContaining({
        method: 'POST',
        headers: {Authorization: 'Bearer secret-token'},
      }),
    );

    const rejected = vi.fn().mockResolvedValue(new Response('', {status: 403}));
    await expect(
      fetchReport({
        days: 7,
        environment: {CLOUDFLARE_ACCOUNT_ID: 'account-id', CLOUDFLARE_ANALYTICS_TOKEN: 'secret-token'},
        fetchImplementation: rejected,
      }),
    ).rejects.toThrow('Cloudflare metrics query failed with HTTP 403.');
  });

  it('gives an actionable error when local configuration is absent', async () => {
    await expect(fetchReport({days: 7, environment: {}, fetchImplementation: vi.fn()})).rejects.toThrow(
      'Copy .env.example to .env',
    );
  });
});
