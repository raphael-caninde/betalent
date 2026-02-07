-- AddForeignKey
ALTER TABLE "affiliates"."Offers"
ADD CONSTRAINT "Offers_config_id_fkey" FOREIGN KEY ("config_id") REFERENCES "affiliates"."Configs" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliates"."DuplicatedProjects"
ADD CONSTRAINT "DuplicatedProjects_config_id_fkey" FOREIGN KEY ("config_id") REFERENCES "affiliates"."Configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliates"."ProjectAffiliations"
ADD CONSTRAINT "ProjectAffiliations_config_id_fkey" FOREIGN KEY ("config_id") REFERENCES "affiliates"."Configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Addresses"
ADD CONSTRAINT "Addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Cloakers"
ADD CONSTRAINT "Cloakers_ad_page_id_fkey" FOREIGN KEY ("ad_page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Cloakers"
ADD CONSTRAINT "Cloakers_domain_id_fkey" FOREIGN KEY ("domain_id") REFERENCES "api"."Domains" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Cloakers"
ADD CONSTRAINT "Cloakers_neutral_page_id_fkey" FOREIGN KEY ("neutral_page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Cloakers"
ADD CONSTRAINT "Cloakers_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Domains"
ADD CONSTRAINT "Domains_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Domains"
ADD CONSTRAINT "Domains_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Domains"
ADD CONSTRAINT "Domains_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."FunnelEdges"
ADD CONSTRAINT "FunnelEdges_from_node_id_fkey" FOREIGN KEY ("from_node_id") REFERENCES "api"."FunnelNodes" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."FunnelEdges"
ADD CONSTRAINT "FunnelEdges_to_node_id_fkey" FOREIGN KEY ("to_node_id") REFERENCES "api"."FunnelNodes" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."FunnelNodes"
ADD CONSTRAINT "FunnelNodes_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."FunnelNodes"
ADD CONSTRAINT "FunnelNodes_funnel_id_fkey" FOREIGN KEY ("funnel_id") REFERENCES "api"."Funnels" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Funnels"
ADD CONSTRAINT "Funnels_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "api"."Courses" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Funnels"
ADD CONSTRAINT "Funnels_domain_id_fkey" FOREIGN KEY ("domain_id") REFERENCES "api"."Domains" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Funnels"
ADD CONSTRAINT "Funnels_original_id_fkey" FOREIGN KEY ("original_id") REFERENCES "api"."Funnels" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Funnels"
ADD CONSTRAINT "Funnels_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Funnels"
ADD CONSTRAINT "Funnels_start_node_id_fkey" FOREIGN KEY ("start_node_id") REFERENCES "api"."FunnelNodes" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Leads"
ADD CONSTRAINT "Leads_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Leads"
ADD CONSTRAINT "Leads_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."PageBuilds"
ADD CONSTRAINT "PageBuilds_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Pages"
ADD CONSTRAINT "Pages_domain_id_fkey" FOREIGN KEY ("domain_id") REFERENCES "api"."Domains" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Pages"
ADD CONSTRAINT "Pages_original_id_fkey" FOREIGN KEY ("original_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Pages"
ADD CONSTRAINT "Pages_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Pages"
ADD CONSTRAINT "Pages_funnel_id_fkey" FOREIGN KEY ("funnel_id") REFERENCES "api"."Funnels" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Pages"
ADD CONSTRAINT "Pages_pack_id_fkey" FOREIGN KEY ("pack_id") REFERENCES "api"."PagePacks" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Projects"
ADD CONSTRAINT "Projects_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Sales"
ADD CONSTRAINT "Sales_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."Sales"
ADD CONSTRAINT "Sales_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."UserInfos"
ADD CONSTRAINT "UserInfos_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."UserSessions"
ADD CONSTRAINT "UserSessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."PagePacks"
ADD CONSTRAINT "PagePacks_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "api"."PagePacks"
ADD CONSTRAINT "PagePacks_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "crm"."LeadActivity"
ADD CONSTRAINT "LeadActivity_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "crm"."Leads" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm"."LeadSubmissions"
ADD CONSTRAINT "LeadSubmissions_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "crm"."Leads" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm"."Leads"
ADD CONSTRAINT "Leads_public_ingest_link_id_fkey" FOREIGN KEY ("public_ingest_link_id") REFERENCES "crm"."PublicIngestLinks" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm"."AppliedTags"
ADD CONSTRAINT "AppliedTags_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "crm"."Leads" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm"."AppliedTags"
ADD CONSTRAINT "AppliedTags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "crm"."Tags" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm"."KanbanSettingsTags"
ADD CONSTRAINT "KanbanSettingsTags_kanban_settings_id_fkey" FOREIGN KEY ("kanban_settings_id") REFERENCES "crm"."KanbanSettings" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm"."KanbanSettingsTags"
ADD CONSTRAINT "KanbanSettingsTags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "crm"."Tags" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."Assets"
ADD CONSTRAINT "Assets_folder_id_fkey" FOREIGN KEY ("folder_id") REFERENCES "editor"."AssetFolders" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."AssetsAssociations"
ADD CONSTRAINT "AssetsAssociations_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "editor"."Assets" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."Pages"
ADD CONSTRAINT "Pages_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "editor"."Contents" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."Pages"
ADD CONSTRAINT "Pages_style_guide_id_fkey" FOREIGN KEY ("style_guide_id") REFERENCES "editor"."StyleGuides" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."ContentVersions"
ADD CONSTRAINT "ContentVersions_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "editor"."Contents" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."BlockTemplates"
ADD CONSTRAINT "BlockTemplates_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "editor"."Contents" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editor"."BlockTemplates"
ADD CONSTRAINT "BlockTemplates_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "editor"."Pages" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."Queues"
ADD CONSTRAINT "Queues_service_slug_fkey" FOREIGN KEY ("service_slug") REFERENCES "events"."Services" ("slug") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."Queues"
ADD CONSTRAINT "Queues_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "events"."Messages" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events"."Errors"
ADD CONSTRAINT "Errors_queue_id_fkey" FOREIGN KEY ("queue_id") REFERENCES "events"."Queues" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flows"."Flows"
ADD CONSTRAINT "Flows_imported_id_fkey" FOREIGN KEY ("imported_id") REFERENCES "flows"."Flows" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flows"."Flows"
ADD CONSTRAINT "Flows_start_step_id_fkey" FOREIGN KEY ("start_step_id") REFERENCES "flows"."FlowsStep" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flows"."FlowsStep"
ADD CONSTRAINT "FlowsStep_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "flows"."Flows" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flows"."FlowInstances"
ADD CONSTRAINT "FlowInstances_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "flows"."Flows" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flows"."FlowInstances"
ADD CONSTRAINT "FlowInstances_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "flows"."FlowsStep" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funnels"."Edges"
ADD CONSTRAINT "Edges_from_node_id_fkey" FOREIGN KEY ("from_node_id") REFERENCES "funnels"."Nodes" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funnels"."Edges"
ADD CONSTRAINT "Edges_to_node_id_fkey" FOREIGN KEY ("to_node_id") REFERENCES "funnels"."Nodes" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funnels"."Nodes"
ADD CONSTRAINT "Nodes_funnel_id_fkey" FOREIGN KEY ("funnel_id") REFERENCES "funnels"."Funnels" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funnels"."Nodes"
ADD CONSTRAINT "Nodes_parent_node_id_fkey" FOREIGN KEY ("parent_node_id") REFERENCES "funnels"."Nodes" ("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."Messages"
ADD CONSTRAINT "Messages_whatsapp_instance_allocation_id_fkey" FOREIGN KEY (
    "whatsapp_instance_allocation_id"
) REFERENCES "hermes"."WhatsAppInstanceAllocations" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."Messages"
ADD CONSTRAINT "Messages_telegram_bot_id_fkey" FOREIGN KEY ("telegram_bot_id") REFERENCES "hermes"."TelegramBot" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."Messages"
ADD CONSTRAINT "Messages_email_sender_signature_id_fkey" FOREIGN KEY ("email_sender_signature_id") REFERENCES "hermes"."EmailSenderSignatures" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."MessageContents"
ADD CONSTRAINT "MessageContents_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "hermes"."Messages" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."ButtonLink"
ADD CONSTRAINT "ButtonLink_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "hermes"."MessageContents" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."MessageInstances"
ADD CONSTRAINT "MessageInstances_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "hermes"."Messages" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."TelegramBotLead"
ADD CONSTRAINT "TelegramBotLead_bot_id_fkey" FOREIGN KEY ("bot_id") REFERENCES "hermes"."TelegramBot" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hermes"."WhatsAppInstanceAllocations"
ADD CONSTRAINT "WhatsAppInstanceAllocations_instance_id_fkey" FOREIGN KEY ("instance_id") REFERENCES "hermes"."WhatsAppInstances" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayHealths"
ADD CONSTRAINT "GatewayHealths_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payments"."Gateways" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayRates"
ADD CONSTRAINT "GatewayRates_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payments"."Gateways" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewaySellers"
ADD CONSTRAINT "GatewaySellers_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "payments"."Sellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewaySellers"
ADD CONSTRAINT "GatewaySellers_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payments"."Gateways" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewaySellerBankAccounts"
ADD CONSTRAINT "GatewaySellerBankAccounts_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payments"."Gateways" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewaySellerBankAccounts"
ADD CONSTRAINT "GatewaySellerBankAccounts_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "payments"."Sellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayBuyers"
ADD CONSTRAINT "GatewayBuyers_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "payments"."Buyers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayBuyers"
ADD CONSTRAINT "GatewayBuyers_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payments"."Gateways" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayBuyerCards"
ADD CONSTRAINT "GatewayBuyerCards_gateway_buyer_id_fkey" FOREIGN KEY ("gateway_buyer_id") REFERENCES "payments"."GatewayBuyers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Recurrences"
ADD CONSTRAINT "Recurrences_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "payments"."Sellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayRecurrences"
ADD CONSTRAINT "GatewayRecurrences_recurrence_id_fkey" FOREIGN KEY ("recurrence_id") REFERENCES "payments"."Recurrences" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."GatewayRecurrences"
ADD CONSTRAINT "GatewayRecurrences_gateway_id_fkey" FOREIGN KEY ("gateway_id") REFERENCES "payments"."Gateways" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Subscriptions"
ADD CONSTRAINT "Subscriptions_gateway_recurrence_id_fkey" FOREIGN KEY ("gateway_recurrence_id") REFERENCES "payments"."GatewayRecurrences" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Subscriptions"
ADD CONSTRAINT "Subscriptions_gateway_buyer_id_fkey" FOREIGN KEY ("gateway_buyer_id") REFERENCES "payments"."GatewayBuyers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Subscriptions"
ADD CONSTRAINT "Subscriptions_gateway_buyer_card_id_fkey" FOREIGN KEY ("gateway_buyer_card_id") REFERENCES "payments"."GatewayBuyerCards" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Subscriptions"
ADD CONSTRAINT "Subscriptions_tracking_id_fkey" FOREIGN KEY ("tracking_id") REFERENCES "payments"."Trackings" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Transactions"
ADD CONSTRAINT "Transactions_gateway_seller_id_fkey" FOREIGN KEY ("gateway_seller_id") REFERENCES "payments"."GatewaySellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Transactions"
ADD CONSTRAINT "Transactions_gateway_buyer_id_fkey" FOREIGN KEY ("gateway_buyer_id") REFERENCES "payments"."GatewayBuyers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Transactions"
ADD CONSTRAINT "Transactions_gateway_buyer_card_id_fkey" FOREIGN KEY ("gateway_buyer_card_id") REFERENCES "payments"."GatewayBuyerCards" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Transactions"
ADD CONSTRAINT "Transactions_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "payments"."Subscriptions" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Transactions"
ADD CONSTRAINT "Transactions_tracking_id_fkey" FOREIGN KEY ("tracking_id") REFERENCES "payments"."Trackings" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."TransactionHistories"
ADD CONSTRAINT "TransactionHistories_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "payments"."Transactions" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."Withdraws"
ADD CONSTRAINT "Withdraws_gateway_seller_bank_account_id_fkey" FOREIGN KEY (
    "gateway_seller_bank_account_id"
) REFERENCES "payments"."GatewaySellerBankAccounts" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."CoproductionSplits"
ADD CONSTRAINT "CoproductionSplits_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "payments"."Transactions" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."CoproductionSplits"
ADD CONSTRAINT "CoproductionSplits_gateway_seller_id_fkey" FOREIGN KEY ("gateway_seller_id") REFERENCES "payments"."GatewaySellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."CoproductionSplits"
ADD CONSTRAINT "CoproductionSplits_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "payments"."Subscriptions" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."AffiliateSplits"
ADD CONSTRAINT "AffiliateSplits_gateway_seller_id_fkey" FOREIGN KEY ("gateway_seller_id") REFERENCES "payments"."GatewaySellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."AffiliateSplits"
ADD CONSTRAINT "AffiliateSplits_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "payments"."Transactions" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."AffiliateSplits"
ADD CONSTRAINT "AffiliateSplits_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "payments"."Subscriptions" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."TransactionPosterioriSplits"
ADD CONSTRAINT "TransactionPosterioriSplits_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "payments"."Transactions" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."TransactionPosterioriSplits"
ADD CONSTRAINT "TransactionPosterioriSplits_gateway_seller_id_fkey" FOREIGN KEY ("gateway_seller_id") REFERENCES "payments"."GatewaySellers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments"."PlansSubscriptionChanges"
ADD CONSTRAINT "PlansSubscriptionChanges_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "payments"."Subscriptions" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."Combos"
ADD CONSTRAINT "Combos_primary_offer_id_fkey" FOREIGN KEY ("primary_offer_id") REFERENCES "products"."Offers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."Combos"
ADD CONSTRAINT "Combos_sub_offer_id_fkey" FOREIGN KEY ("sub_offer_id") REFERENCES "products"."Offers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."Offers"
ADD CONSTRAINT "Offers_offer_support_email_id_fkey" FOREIGN KEY ("offer_support_email_id") REFERENCES "products"."OffersSupportEmail" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."Offers"
ADD CONSTRAINT "Offers_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"."Products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."OfferDeliverables"
ADD CONSTRAINT "OfferDeliverables_deliverables_id_fkey" FOREIGN KEY ("deliverables_id") REFERENCES "products"."Deliverables" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."OfferDeliverables"
ADD CONSTRAINT "OfferDeliverables_offer_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "products"."Offers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products"."Coproductions"
ADD CONSTRAINT "Coproductions_offer_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "products"."Offers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;