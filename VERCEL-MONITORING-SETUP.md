# Vercel Monitoring Setup Guide

## ✅ Installed Packages

### 1. **@vercel/speed-insights** (v1.2.0)
Tracks Core Web Vitals and performance metrics in real-time.

### 2. **@vercel/analytics** (v1.5.0)
Provides page view analytics and user behavior tracking.

---

## Configuration

Both packages have been properly configured in your application:

### File: `src/app/layout.tsx`

```tsx
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
```

---

## What You Get

### Speed Insights
- **Real User Monitoring (RUM)**: Track actual user performance
- **Core Web Vitals**:
  - LCP (Largest Contentful Paint)
  - FID (First Input Delay)
  - CLS (Cumulative Layout Shift)
  - FCP (First Contentful Paint)
  - TTFB (Time to First Byte)
- **Performance Score**: Overall site performance rating
- **Device & Browser Breakdown**: See performance by device type

### Analytics
- **Page Views**: Track visitor traffic
- **Top Pages**: See most visited pages
- **Referrers**: Understand where traffic comes from
- **Devices**: Desktop vs Mobile breakdown
- **Locations**: Geographic distribution of visitors
- **Privacy-Friendly**: No cookies, GDPR compliant

---

## Accessing Your Data

Once deployed to Vercel:

1. **Go to your Vercel Dashboard**: https://vercel.com/dashboard
2. **Select your project**: Click on "drycleaners"
3. **Navigate to tabs**:
   - **Speed Insights**: Click "Speed Insights" tab
   - **Analytics**: Click "Analytics" tab

---

## Features & Benefits

### Speed Insights Features
✓ Real-time performance monitoring
✓ Historical performance trends
✓ Performance by page/route
✓ Device-specific metrics
✓ Geographic performance data
✓ Automatic alerts for performance degradation

### Analytics Features
✓ Real-time visitor tracking
✓ No impact on site performance
✓ Privacy-first (no cookies)
✓ GDPR & CCPA compliant
✓ Custom event tracking (optional)
✓ Integration with Vercel deployments

---

## Pricing

### Speed Insights
- **Hobby Plan**: 100,000 data points/month (FREE)
- **Pro Plan**: 1,000,000 data points/month
- **Enterprise**: Custom limits

### Analytics
- **Hobby Plan**: 2,500 events/month (FREE)
- **Pro Plan**: 100,000 events/month
- **Enterprise**: Custom limits

For most small to medium sites, the **FREE tier is sufficient**.

---

## Advanced Configuration (Optional)

### Custom Event Tracking

If you want to track custom events:

```tsx
import { track } from '@vercel/analytics';

// Track button clicks
track('button_clicked', { button_name: 'subscribe' });

// Track form submissions
track('form_submitted', { form_type: 'newsletter' });
```

### Speed Insights Options

You can customize Speed Insights behavior:

```tsx
<SpeedInsights
  sampleRate={1.0}  // 100% of users (default: 0.1 = 10%)
  route="/custom-route"  // Custom route name
  debug={false}  // Enable debug mode in development
/>
```

### Analytics Options

```tsx
<Analytics
  beforeSend={(event) => {
    // Filter or modify events before sending
    return event;
  }}
  debug={false}  // Enable debug mode
/>
```

---

## Development vs Production

### Development
- Speed Insights: Disabled by default (no data sent)
- Analytics: Disabled by default (no data sent)
- Debug mode available for testing

### Production (Vercel)
- Both automatically enabled when deployed
- Data appears in dashboard within minutes
- No additional configuration needed

---

## Verification

After deployment, verify everything is working:

1. **Deploy to Vercel**: `vercel` or push to GitHub
2. **Visit your site**: Open your deployed URL
3. **Check Dashboard**: 
   - Go to Vercel Dashboard
   - Select your project
   - Click "Speed Insights" - should see data within 5-10 minutes
   - Click "Analytics" - should see page views immediately

---

## Build Verification

✅ All checks passed:
```bash
npm run lint        # ✓ Passed
npm run type-check  # ✓ Passed
npm run build       # ✓ Passed (0 errors, 0 warnings)
```

---

## Performance Impact

Both packages are optimized for minimal impact:

- **Speed Insights**: ~1KB gzipped
- **Analytics**: ~1KB gzipped
- **Total Added**: ~2KB to your bundle
- **Load Time Impact**: < 10ms
- **No blocking scripts**: Loaded asynchronously

---

## Best Practices

1. **Monitor Regularly**: Check dashboard weekly for trends
2. **Set Performance Budgets**: Use Speed Insights alerts
3. **Track Key Pages**: Focus on high-traffic routes
4. **Compare Deployments**: See performance impact of changes
5. **Use Data for Optimization**: Let metrics guide improvements

---

## Troubleshooting

### No Data Showing?

1. **Verify deployment**: Ensure site is deployed to Vercel
2. **Check environment**: Data only sent in production
3. **Wait a few minutes**: Initial data can take 5-10 minutes
4. **Verify project**: Ensure you're viewing correct project in dashboard

### Debug Mode

Enable debug mode in development:

```tsx
<SpeedInsights debug={true} />
<Analytics debug={true} />
```

Check browser console for debug messages.

---

## Resources

- **Speed Insights Docs**: https://vercel.com/docs/speed-insights
- **Analytics Docs**: https://vercel.com/docs/analytics
- **Dashboard**: https://vercel.com/dashboard
- **Support**: https://vercel.com/support

---

## Next Steps

1. ✅ **Packages Installed**: @vercel/speed-insights, @vercel/analytics
2. ✅ **Configuration Complete**: Added to layout.tsx
3. ✅ **Build Verified**: All tests passing
4. 🚀 **Ready to Deploy**: Deploy to Vercel to start collecting data

---

**Status**: ✅ **MONITORING CONFIGURED & READY**

Last updated: 2025-10-09
Build status: SUCCESS (0 errors, 0 warnings)
