DROP MATERIALIZED VIEW IF EXISTS api."ViewAnalyticsAbsolutes";

CREATE MATERIALIZED VIEW api."ViewAnalyticsAbsolutes" AS
 SELECT gen_random_uuid() AS unique_id,
    users.id AS owner_id,
    projects.id AS project_id,
    funnels.id AS funnel_id,
    -- Leads metrics
    count(leads.id) AS leads,
    count(leads.id) FILTER (WHERE (leads.created_at > (now() - '60 days'::interval))) AS leads_last_60_days,
    count(leads.id) FILTER (WHERE (leads.created_at > (now() - '30 days'::interval))) AS leads_last_30_days,
    count(leads.id) FILTER (WHERE (leads.created_at > (now() - '15 days'::interval))) AS leads_last_15_days,
    count(leads.id) FILTER (WHERE (leads.created_at > (now() - '14 days'::interval))) AS leads_last_14_days,
    count(leads.id) FILTER (WHERE (leads.created_at > (now() - '7 days'::interval))) AS leads_last_7_days,
    -- Sales metrics
    count(sales.id) AS sales,
    count(sales.id) FILTER (WHERE (sales.created_at > (now() - '60 days'::interval))) AS sales_last_60_days,
    count(sales.id) FILTER (WHERE (sales.created_at > (now() - '30 days'::interval))) AS sales_last_30_days,
    count(sales.id) FILTER (WHERE (sales.created_at > (now() - '15 days'::interval))) AS sales_last_15_days,
    count(sales.id) FILTER (WHERE (sales.created_at > (now() - '14 days'::interval))) AS sales_last_14_days,
    count(sales.id) FILTER (WHERE (sales.created_at > (now() - '7 days'::interval))) AS sales_last_7_days,
    -- Buyers metrics
    count(DISTINCT sales.lead_id) AS buyers,
    count(DISTINCT sales.lead_id) FILTER (WHERE (sales.created_at > (now() - '60 days'::interval))) AS buyers_last_60_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE (sales.created_at > (now() - '30 days'::interval))) AS buyers_last_30_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE (sales.created_at > (now() - '15 days'::interval))) AS buyers_last_15_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE (sales.created_at > (now() - '14 days'::interval))) AS buyers_last_14_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE (sales.created_at > (now() - '7 days'::interval))) AS buyers_last_7_days,
    -- Revenue metrics
    sum(sales.value) AS revenue,
    sum(sales.value) FILTER (WHERE (sales.created_at > (now() - '60 days'::interval))) AS revenue_last_60_days,
    sum(sales.value) FILTER (WHERE (sales.created_at > (now() - '30 days'::interval))) AS revenue_last_30_days,
    sum(sales.value) FILTER (WHERE (sales.created_at > (now() - '15 days'::interval))) AS revenue_last_15_days,
    sum(sales.value) FILTER (WHERE (sales.created_at > (now() - '14 days'::interval))) AS revenue_last_14_days,
    sum(sales.value) FILTER (WHERE (sales.created_at > (now() - '7 days'::interval))) AS revenue_last_7_days
   FROM ((((((api."Users" users
     LEFT JOIN api."Projects" projects ON (((users.id)::uuid = (projects.owner_id)::uuid)))
     LEFT JOIN api."Pages" pages ON (((projects.id)::uuid = (pages.project_id)::uuid)))
     LEFT JOIN api."FunnelNodes" funnelnodes ON (((pages.id)::uuid = (funnelnodes.page_id)::uuid)))
     LEFT JOIN api."Funnels" funnels ON (((funnelnodes.funnel_id)::uuid = (funnels.id)::uuid)))
     LEFT JOIN api."Leads" leads ON (((pages.id)::uuid = (leads.page_id)::uuid)))
     LEFT JOIN api."Sales" sales ON (((pages.id)::uuid = (sales.page_id)::uuid)))
  GROUP BY users.id, projects.id, funnels.id
UNION ALL
 SELECT gen_random_uuid() AS unique_id,
    leads.owner_id,
    NULL::uuid AS project_id,
    NULL::uuid AS funnel_id,
    -- Leads metrics
    count(leads.id) FILTER (WHERE (leads.page_id IS NULL)) AS leads,
    count(leads.id) FILTER (WHERE ((leads.page_id IS NULL) AND (leads.created_at > (now() - '60 days'::interval)))) AS leads_last_60_days,
    count(leads.id) FILTER (WHERE ((leads.page_id IS NULL) AND (leads.created_at > (now() - '30 days'::interval)))) AS leads_last_30_days,
    count(leads.id) FILTER (WHERE ((leads.page_id IS NULL) AND (leads.created_at > (now() - '15 days'::interval)))) AS leads_last_15_days,
    count(leads.id) FILTER (WHERE ((leads.page_id IS NULL) AND (leads.created_at > (now() - '14 days'::interval)))) AS leads_last_14_days,
    count(leads.id) FILTER (WHERE ((leads.page_id IS NULL) AND (leads.created_at > (now() - '7 days'::interval)))) AS leads_last_7_days,
    -- Sales metrics
    count(sales.id) FILTER (WHERE ((leads.page_id IS NULL) AND (sales.page_id IS NULL))) AS sales,
    count(sales.id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '60 days'::interval)))) AS sales_last_60_days,
    count(sales.id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '30 days'::interval)))) AS sales_last_30_days,
    count(sales.id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '15 days'::interval)))) AS sales_last_15_days,
    count(sales.id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '14 days'::interval)))) AS sales_last_14_days,
    count(sales.id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '7 days'::interval)))) AS sales_last_7_days,
    -- Buyers metrics
    count(DISTINCT sales.lead_id) FILTER (WHERE ((leads.page_id IS NULL) AND (sales.page_id IS NULL))) AS buyers,
    count(DISTINCT sales.lead_id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '60 days'::interval)))) AS buyers_last_60_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '30 days'::interval)))) AS buyers_last_30_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '15 days'::interval)))) AS buyers_last_15_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '14 days'::interval)))) AS buyers_last_14_days,
    count(DISTINCT sales.lead_id) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '7 days'::interval)))) AS buyers_last_7_days,
    -- Revenue metrics
    sum(sales.value) FILTER (WHERE (sales.page_id IS NULL)) AS revenue,
    sum(sales.value) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '60 days'::interval)))) AS revenue_last_60_days,
    sum(sales.value) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '30 days'::interval)))) AS revenue_last_30_days,
    sum(sales.value) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '15 days'::interval)))) AS revenue_last_15_days,
    sum(sales.value) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '14 days'::interval)))) AS revenue_last_14_days,
    sum(sales.value) FILTER (WHERE ((sales.page_id IS NULL) AND (sales.created_at > (now() - '7 days'::interval)))) AS revenue_last_7_days
   FROM (api."Leads" leads
     LEFT JOIN api."Sales" sales ON (((leads.id)::uuid = (sales.lead_id)::uuid)))
  GROUP BY leads.owner_id
  WITH NO DATA;
REFRESH MATERIALIZED VIEW api."ViewAnalyticsAbsolutes";