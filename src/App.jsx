import { useState, useMemo, useRef, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, Legend, PieChart, Pie, ScatterChart, Scatter, ZAxis, ReferenceLine
} from "recharts";

const C = {
  bg: "#0B1120", card: "#111827", cardHover: "#1a2235",
  border: "#1E293B", borderLight: "#334155",
  text: "#E2E8F0", textMuted: "#94A3B8", textDim: "#64748B",
  accent: "#3B82F6", accentDim: "#1E40AF",
  green: "#10B981", greenDim: "#065F46",
  amber: "#F59E0B", amberDim: "#92400E",
  red: "#EF4444", redDim: "#991B1B",
  purple: "#8B5CF6", cyan: "#06B6D4", pink: "#EC4899",
  orange: "#F97316", teal: "#14B8A6",
};

const seriesColors = [C.accent, C.green, C.amber, C.red, C.purple, C.cyan, C.pink, C.orange, C.teal];

const genTypeColors = {
  "Co-located": C.green,
  "Storage": C.accent,
  "Solar": C.amber,
  "Wind": C.purple,
  "Gas/Thermal": C.red,
  "Utility/Co-op": C.cyan,
  "Other": C.textDim,
};

// Customer type classification
const classifyCustomer = (name) => {
  const n = name.toUpperCase();
  if (n.includes("ARIZONA PUBLIC SERVICE") || n.includes("PUBLIC SERVICE COMPANY OF NEW MEXICO") ||
      n.includes("PUBLIC SERVICE OF NEW MEXICO")) return "IOU";
  if (n.includes("UNITED POWER") || n.includes("KIT CARSON ELECTRIC") ||
      n.includes("COLORADO SPRINGS")) return "Co-op/Muni";
  if (n.includes("SHELL ENERGY") || n.includes("CALPINE ENERGY") ||
      n.includes("CONSTELLATION ENERGY")) return "Marketer";
  if (n.includes("NUCOR")) return "Industrial";
  return "Other";
};

const customerTypeColors = {
  "IOU": "#C084FC",        // purple/lilac
  "Co-op/Muni": C.cyan,
  "Marketer": C.orange,
  "Industrial": C.pink,
  "Other": C.textDim,
};

const RAW_DATA = [
  {
    "gen_type": "Co-located",
    "seller_company_name": "Arroyo Energy Storage LLC",
    "customer_company_name": "PUBLIC SERVICE COMPANY OF NEW MEXICO",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "Public Service Co of NM",
    "contract_service_agreement": "ARR - BESS - 001",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-22",
    "latest_trade_date": "2023-06-22",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 7.46,
    "max_price_kw_mo": 7.46,
    "avg_price_kw_mo": 7.46,
    "min_qty_kw": 139968.7,
    "max_qty_kw": 139968.7,
    "avg_qty_kw": 139968.7,
    "total_transaction_charge": 3132499.5,
    "eia_plant_name": "Arroyo Solar Energy Storage Hybrid",
    "latitude": 35.97,
    "longitude": -107.56,
    "rated_power_mw": 450.0,
    "rated_energy_mwh": 600.0,
    "eia_technology": "Batteries, Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "El Sol Energy Storage LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "El Sol 69 kV Station",
    "contract_service_agreement": "APS20240223",
    "type_of_rate": "RTO/ISO",
    "transaction_count": 3,
    "earliest_trade_date": "2024-02-23",
    "latest_trade_date": "2024-02-23",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 14.5,
    "max_price_kw_mo": 14.5,
    "avg_price_kw_mo": 14.5,
    "min_qty_kw": 47500.0,
    "max_qty_kw": 47500.0,
    "avg_qty_kw": 47500.0,
    "total_transaction_charge": 2066250.0,
    "eia_plant_name": "Intel - Ocotillo Campus Solar",
    "latitude": 33.24,
    "longitude": -111.89,
    "rated_power_mw": 4.2,
    "rated_energy_mwh": null,
    "eia_technology": "Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Harquahala Sun 2, LLC",
    "customer_company_name": "Arizona Public Service",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "DELANEY500",
    "contract_service_agreement": "BESS Capacity Agreement",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2025-10-01",
    "latest_trade_date": "2025-10-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-30",
    "min_price_kw_mo": 13.58,
    "max_price_kw_mo": 13.58,
    "avg_price_kw_mo": 13.58,
    "min_qty_kw": 300000.0,
    "max_qty_kw": 300000.0,
    "avg_qty_kw": 300000.0,
    "total_transaction_charge": 12222000.0,
    "eia_plant_name": "Harquahala Sun Solar Project",
    "latitude": 33.44,
    "longitude": -113.14,
    "rated_power_mw": 150.0,
    "rated_energy_mwh": null,
    "eia_technology": "Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Harquahala Sun 2, LLC",
    "customer_company_name": "Arizona Public Service",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "DELANEY500",
    "contract_service_agreement": "Solar Capacity Agreement",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2025-10-01",
    "latest_trade_date": "2025-10-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-30",
    "min_price_kw_mo": 9.7,
    "max_price_kw_mo": 9.7,
    "avg_price_kw_mo": 9.7,
    "min_qty_kw": 300000.0,
    "max_qty_kw": 300000.0,
    "avg_qty_kw": 300000.0,
    "total_transaction_charge": 8730000.0,
    "eia_plant_name": "Harquahala Sun Solar Project",
    "latitude": 33.44,
    "longitude": -113.14,
    "rated_power_mw": 150.0,
    "rated_energy_mwh": null,
    "eia_technology": "Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Jicarilla Storage 1 LLC",
    "customer_company_name": "Public Service of New Mexico",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "WECC Path 48",
    "contract_service_agreement": "PNM100001",
    "type_of_rate": "FIXED",
    "transaction_count": 1,
    "earliest_trade_date": "2019-06-24",
    "latest_trade_date": "2019-06-24",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 9.97,
    "max_price_kw_mo": 9.97,
    "avg_price_kw_mo": 9.97,
    "min_qty_kw": 20000.0,
    "max_qty_kw": 20000.0,
    "avg_qty_kw": 20000.0,
    "total_transaction_charge": 199400.0,
    "eia_plant_name": "Jicarilla Solar 2",
    "latitude": 36.14,
    "longitude": -107.17,
    "rated_power_mw": 50.0,
    "rated_energy_mwh": null,
    "eia_technology": "Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Mesquite Solar 5, LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "500kV - Hassayampa Switchyard",
    "contract_service_agreement": "101315",
    "type_of_rate": "FIXED",
    "transaction_count": 6,
    "earliest_trade_date": "2021-10-28",
    "latest_trade_date": "2021-10-28",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 4.66,
    "max_price_kw_mo": 7.71,
    "avg_price_kw_mo": 6.18,
    "min_qty_kw": 60000.0,
    "max_qty_kw": 60000.0,
    "avg_qty_kw": 60000.0,
    "total_transaction_charge": 2226600.0,
    "eia_plant_name": "Mesquite Solar 5, LLC",
    "latitude": 33.33,
    "longitude": -112.92,
    "rated_power_mw": 120.0,
    "rated_energy_mwh": 240.0,
    "eia_technology": "Batteries, Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Parkway Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection at Primary Meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-29",
    "latest_trade_date": "2023-06-29",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 7739.34,
    "max_qty_kw": 7739.34,
    "avg_qty_kw": 7739.34,
    "total_transaction_charge": 392616.9,
    "eia_plant_name": "Decatur Parkway Solar Project, LLC",
    "latitude": 30.99,
    "longitude": -84.63,
    "rated_power_mw": 80.0,
    "rated_energy_mwh": null,
    "eia_technology": "Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Serrano Solar, LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "AZPS",
    "contract_service_agreement": "Participating Generator",
    "type_of_rate": "FIXED",
    "transaction_count": 6,
    "earliest_trade_date": "2025-10-01",
    "latest_trade_date": "2025-12-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 7.81,
    "max_price_kw_mo": 13.18,
    "avg_price_kw_mo": 10.49,
    "min_qty_kw": 170000.0,
    "max_qty_kw": 213750.0,
    "avg_qty_kw": 191875.0,
    "total_transaction_charge": 12434775.0,
    "eia_plant_name": "Serrano",
    "latitude": 32.5,
    "longitude": -111.3,
    "rated_power_mw": 383.8,
    "rated_energy_mwh": 855.0,
    "eia_technology": "Batteries, Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Sun Streams Expansion, LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "AZPS",
    "contract_service_agreement": "Participating Generator",
    "type_of_rate": "FIXED",
    "transaction_count": 6,
    "earliest_trade_date": "2025-10-01",
    "latest_trade_date": "2025-12-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 8.01,
    "max_price_kw_mo": 13.07,
    "avg_price_kw_mo": 10.01,
    "min_qty_kw": 300000.0,
    "max_qty_kw": 300000.0,
    "avg_qty_kw": 300000.0,
    "total_transaction_charge": 18014820.0,
    "eia_plant_name": "Sun Streams 4",
    "latitude": 33.36,
    "longitude": -112.78,
    "rated_power_mw": 600.0,
    "rated_energy_mwh": 1200.0,
    "eia_technology": "Batteries, Solar Photovoltaic"
  },
  {
    "gen_type": "Co-located",
    "seller_company_name": "Sun Streams PVS, LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "AZPS",
    "contract_service_agreement": "Participating Generator",
    "type_of_rate": "FIXED",
    "transaction_count": 6,
    "earliest_trade_date": "2025-10-01",
    "latest_trade_date": "2025-12-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 6.81,
    "max_price_kw_mo": 9.89,
    "avg_price_kw_mo": 8.35,
    "min_qty_kw": 215000.0,
    "max_qty_kw": 215000.0,
    "avg_qty_kw": 215000.0,
    "total_transaction_charge": 10771500.0,
    "eia_plant_name": "Sun Streams 3",
    "latitude": 33.33,
    "longitude": -112.81,
    "rated_power_mw": 430.0,
    "rated_energy_mwh": 860.0,
    "eia_technology": "Batteries, Solar Photovoltaic"
  },
  {
    "gen_type": "Gas/Thermal",
    "seller_company_name": "Mountain Peak Power, LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "United Power\u2019s Tesla Substation",
    "contract_service_agreement": "UP Tolling 1",
    "type_of_rate": "FIXED",
    "transaction_count": 18,
    "earliest_trade_date": "2025-10-01",
    "latest_trade_date": "2025-12-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 18.65,
    "max_price_kw_mo": 18.65,
    "avg_price_kw_mo": 18.65,
    "min_qty_kw": 26625.3,
    "max_qty_kw": 28220.3,
    "avg_qty_kw": 27253.47,
    "total_transaction_charge": 9148988.7,
    "eia_plant_name": "Mountain Peak Power Station",
    "latitude": 40.15,
    "longitude": -104.55,
    "rated_power_mw": 162.6,
    "rated_energy_mwh": null,
    "eia_technology": "Natural Gas Fired Combustion Turbine"
  },
  {
    "gen_type": "Gas/Thermal",
    "seller_company_name": "South Point Energy Center, LLC",
    "customer_company_name": "Calpine Energy Services, L.P.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WALC",
    "point_of_delivery_specific_location": "SOUTHPOINT",
    "contract_service_agreement": "SOUTH-2.3.4-62682",
    "type_of_rate": "FIXED",
    "transaction_count": 1,
    "earliest_trade_date": "2025-01-01",
    "latest_trade_date": "2025-01-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 15.2,
    "max_price_kw_mo": 15.2,
    "avg_price_kw_mo": 15.2,
    "min_qty_kw": 738000.0,
    "max_qty_kw": 738000.0,
    "avg_qty_kw": 738000.0,
    "total_transaction_charge": 11216625.0,
    "eia_plant_name": null,
    "latitude": null,
    "longitude": null,
    "rated_power_mw": null,
    "rated_energy_mwh": null,
    "eia_technology": null
  },
  {
    "gen_type": "Gas/Thermal",
    "seller_company_name": "Valencia Power, LLC",
    "customer_company_name": "Public Service Company of New Mexico",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "TOME SUBSTATION",
    "contract_service_agreement": "Valencia Power, LLC 04_18_2007",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2019-07-01",
    "latest_trade_date": "2019-09-01",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 8.46,
    "max_price_kw_mo": 8.46,
    "avg_price_kw_mo": 8.46,
    "min_qty_kw": 152698.0,
    "max_qty_kw": 152698.0,
    "avg_qty_kw": 152698.0,
    "total_transaction_charge": 3877154.26,
    "eia_plant_name": "Valencia Energy Facility",
    "latitude": 34.61,
    "longitude": -106.73,
    "rated_power_mw": 159.5,
    "rated_energy_mwh": null,
    "eia_technology": "Natural Gas Fired Combustion Turbine"
  },
  {
    "gen_type": "Gas/Thermal",
    "seller_company_name": "Yuma Cogeneration Associates",
    "customer_company_name": "Constellation Energy Generation , LLC",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "North Gila Substation",
    "contract_service_agreement": "Constellation RA Capacity",
    "type_of_rate": "RTO/ISO",
    "transaction_count": 3,
    "earliest_trade_date": "2024-01-23",
    "latest_trade_date": "2024-01-23",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 22.0,
    "max_price_kw_mo": 22.0,
    "avg_price_kw_mo": 22.0,
    "min_qty_kw": 51000.0,
    "max_qty_kw": 51000.0,
    "avg_qty_kw": 51000.0,
    "total_transaction_charge": 3366000.0,
    "eia_plant_name": "Yuma Cogeneration Associates",
    "latitude": 32.73,
    "longitude": -114.65,
    "rated_power_mw": 62.6,
    "rated_energy_mwh": null,
    "eia_technology": "Natural Gas Fired Combined Cycle"
  },
  {
    "gen_type": "Other",
    "seller_company_name": "CP Energy Marketing (US) Inc.",
    "customer_company_name": "Shell Energy North America (US), L.P.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WALC",
    "point_of_delivery_specific_location": "ARLINGTON VALLEY",
    "contract_service_agreement": "M03-04-082",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2019-03-19",
    "latest_trade_date": "2019-03-19",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 2.2,
    "max_price_kw_mo": 2.2,
    "avg_price_kw_mo": 2.2,
    "min_qty_kw": 500000.0,
    "max_qty_kw": 500000.0,
    "avg_qty_kw": 500000.0,
    "total_transaction_charge": 3300000.0,
    "eia_plant_name": "Marathon Bay Area Cogen",
    "latitude": 38.02,
    "longitude": -122.06,
    "rated_power_mw": 113.5,
    "rated_energy_mwh": null,
    "eia_technology": "Natural Gas Fired Combined Cycle"
  },
  {
    "gen_type": "Other",
    "seller_company_name": "Prairie Center Energy LLC",
    "customer_company_name": "United Power",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Prairie Center Substation",
    "contract_service_agreement": "UPI PPA",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2025-07-31",
    "latest_trade_date": "2025-09-30",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 15.65,
    "max_price_kw_mo": 16.1,
    "avg_price_kw_mo": 15.95,
    "min_qty_kw": 33667.0,
    "max_qty_kw": 33667.0,
    "avg_qty_kw": 33667.0,
    "total_transaction_charge": 1611063.0,
    "eia_plant_name": "Prairie Center Energy LLC",
    "latitude": 39.93,
    "longitude": -104.79,
    "rated_power_mw": 35.4,
    "rated_energy_mwh": 235.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Other",
    "seller_company_name": "RE Papago LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "500 kV APS Delaney Substation",
    "contract_service_agreement": "TA1",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-30",
    "latest_trade_date": "2023-06-30",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 12.2,
    "max_price_kw_mo": 12.2,
    "avg_price_kw_mo": 12.2,
    "min_qty_kw": 300000.0,
    "max_qty_kw": 300000.0,
    "avg_qty_kw": 300000.0,
    "total_transaction_charge": 10980000.0,
    "eia_plant_name": "Papago Energy Storage",
    "latitude": 33.48,
    "longitude": -113.04,
    "rated_power_mw": 300.0,
    "rated_energy_mwh": 1200.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Other",
    "seller_company_name": "Shallow Basket Energy, LLC",
    "customer_company_name": "Kit Carson Electric Cooperative, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "345 kV Jicarilla Switching Station",
    "contract_service_agreement": "PPA",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2025-05-30",
    "latest_trade_date": "2025-05-30",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 10.97,
    "max_price_kw_mo": 10.97,
    "avg_price_kw_mo": 10.97,
    "min_qty_kw": 50000.0,
    "max_qty_kw": 50000.0,
    "avg_qty_kw": 50000.0,
    "total_transaction_charge": 1645500.0,
    "eia_plant_name": "Shallow Basket",
    "latitude": 36.25,
    "longitude": -107.31,
    "rated_power_mw": 190.0,
    "rated_energy_mwh": 200.0,
    "eia_technology": "Batteries, Solar Photovoltaic"
  },
  {
    "gen_type": "Solar",
    "seller_company_name": "Sky Ranch Solar, LLC",
    "customer_company_name": "Public Service Company of New Mexico",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "SUNRANCH_1_SKYRANCHES",
    "contract_service_agreement": "19891",
    "type_of_rate": "FIXED",
    "transaction_count": 1,
    "earliest_trade_date": "2022-10-11",
    "latest_trade_date": "2022-10-11",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 7.86,
    "max_price_kw_mo": 7.86,
    "avg_price_kw_mo": 7.86,
    "min_qty_kw": 150000.0,
    "max_qty_kw": 150000.0,
    "avg_qty_kw": 150000.0,
    "total_transaction_charge": 1179000.0,
    "eia_plant_name": null,
    "latitude": null,
    "longitude": null,
    "rated_power_mw": null,
    "rated_energy_mwh": null,
    "eia_technology": null
  },
  {
    "gen_type": "Solar",
    "seller_company_name": "Yuma Solar Energy LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "Desert Sands 69kV Substation",
    "contract_service_agreement": "YSAPS05192023",
    "type_of_rate": "RTO/ISO",
    "transaction_count": 6,
    "earliest_trade_date": "2023-05-19",
    "latest_trade_date": "2023-05-19",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 9.75,
    "max_price_kw_mo": 14.93,
    "avg_price_kw_mo": 12.34,
    "min_qty_kw": 67000.0,
    "max_qty_kw": 70000.0,
    "avg_qty_kw": 68500.0,
    "total_transaction_charge": 5048430.0,
    "eia_plant_name": "Yuma Cogeneration Associates",
    "latitude": 32.73,
    "longitude": -114.65,
    "rated_power_mw": 62.6,
    "rated_energy_mwh": null,
    "eia_technology": "Natural Gas Fired Combined Cycle"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "AES ES Westwing, LLC",
    "customer_company_name": "Arizona Public Service",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "Delivery Point on APS System",
    "contract_service_agreement": "Westwing.APS.01",
    "type_of_rate": "FORMULA",
    "transaction_count": 3,
    "earliest_trade_date": "2019-02-15",
    "latest_trade_date": "2019-02-15",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 14.0,
    "max_price_kw_mo": 14.0,
    "avg_price_kw_mo": 14.0,
    "min_qty_kw": 80300.0,
    "max_qty_kw": 80300.0,
    "avg_qty_kw": 80300.0,
    "total_transaction_charge": 3372600.0,
    "eia_plant_name": null,
    "latitude": null,
    "longitude": null,
    "rated_power_mw": null,
    "rated_energy_mwh": null,
    "eia_technology": null
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Bromley Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection to primary meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-29",
    "latest_trade_date": "2023-06-29",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 11721.03,
    "max_qty_kw": 11721.03,
    "avg_qty_kw": 11721.03,
    "total_transaction_charge": 594607.86,
    "eia_plant_name": "Bromley Battery Storage",
    "latitude": 39.98,
    "longitude": -104.77,
    "rated_power_mw": 11.8,
    "rated_energy_mwh": 47.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Davis UP Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection to primary meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-29",
    "latest_trade_date": "2023-06-29",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 11811.56,
    "max_qty_kw": 11811.56,
    "avg_qty_kw": 11811.56,
    "total_transaction_charge": 599200.44,
    "eia_plant_name": "Davis Battery Storage",
    "latitude": 40.14,
    "longitude": -104.75,
    "rated_power_mw": 11.8,
    "rated_energy_mwh": 47.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Frederick Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection to primary meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-29",
    "latest_trade_date": "2023-06-29",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 7772.15,
    "max_qty_kw": 7772.15,
    "avg_qty_kw": 7772.15,
    "total_transaction_charge": 394281.15,
    "eia_plant_name": "Frederick Battery Storage",
    "latitude": 40.1,
    "longitude": -104.98,
    "rated_power_mw": 7.8,
    "rated_energy_mwh": 31.3,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Jackson Fuller Energy Storage, LLC",
    "customer_company_name": "Colorado Springs  Utilities",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Jackson Fuller Substation 230 kV Bus",
    "contract_service_agreement": "21887",
    "type_of_rate": "FIXED",
    "transaction_count": 1,
    "earliest_trade_date": "2023-10-19",
    "latest_trade_date": "2023-10-19",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 11.26,
    "max_price_kw_mo": 11.26,
    "avg_price_kw_mo": 11.26,
    "min_qty_kw": 300000.0,
    "max_qty_kw": 300000.0,
    "avg_qty_kw": 300000.0,
    "total_transaction_charge": 3378000.0,
    "eia_plant_name": "Jackson Fuller Energy Storage",
    "latitude": 38.94,
    "longitude": -104.63,
    "rated_power_mw": 100.0,
    "rated_energy_mwh": 100.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Keenesburg Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection to Primary Meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-29",
    "latest_trade_date": "2023-06-29",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 11493.95,
    "max_qty_kw": 11493.95,
    "avg_qty_kw": 11493.95,
    "total_transaction_charge": 583087.86,
    "eia_plant_name": "Keenesburg Battery Storage",
    "latitude": 40.15,
    "longitude": -104.55,
    "rated_power_mw": 11.8,
    "rated_energy_mwh": 47.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Kingman Energy Storage LLC",
    "customer_company_name": "NUCOR Steel Kingman, LLC",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WALC",
    "point_of_delivery_specific_location": "Disconnect switch #1281 at McConnico Substation",
    "contract_service_agreement": "NUCOR Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2024-10-17",
    "latest_trade_date": "2024-10-17",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 12.85,
    "max_price_kw_mo": 12.85,
    "avg_price_kw_mo": 12.85,
    "min_qty_kw": 50000.0,
    "max_qty_kw": 50000.0,
    "avg_qty_kw": 50000.0,
    "total_transaction_charge": 1927500.0,
    "eia_plant_name": "Kingman Energy Storage",
    "latitude": 35.08,
    "longitude": -114.05,
    "rated_power_mw": 50.0,
    "rated_energy_mwh": 200.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Mead Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection to Primary Meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2024-06-12",
    "latest_trade_date": "2024-06-12",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 7734.52,
    "max_qty_kw": 7734.52,
    "avg_qty_kw": 7734.52,
    "total_transaction_charge": 392372.19,
    "eia_plant_name": "Mead Battery Storage",
    "latitude": 40.22,
    "longitude": -104.94,
    "rated_power_mw": 7.8,
    "rated_energy_mwh": 31.3,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Platte Valley Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection at Primary Meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2023-06-29",
    "latest_trade_date": "2023-06-29",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 7810.51,
    "max_qty_kw": 7810.51,
    "avg_qty_kw": 7810.51,
    "total_transaction_charge": 396227.14,
    "eia_plant_name": "Platte Valley Battery Storage",
    "latitude": 39.99,
    "longitude": -104.85,
    "rated_power_mw": 7.8,
    "rated_energy_mwh": 31.3,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Pluto Energy Storage, LLC",
    "customer_company_name": "Arizona Public Service Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "APS Sarival 69kV substation",
    "contract_service_agreement": "21653",
    "type_of_rate": "FIXED",
    "transaction_count": 1,
    "earliest_trade_date": "2023-07-19",
    "latest_trade_date": "2023-07-19",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 13.96,
    "max_price_kw_mo": 13.96,
    "avg_price_kw_mo": 13.96,
    "min_qty_kw": 225000.0,
    "max_qty_kw": 225000.0,
    "avg_qty_kw": 225000.0,
    "total_transaction_charge": 3141000.0,
    "eia_plant_name": "Pluto Energy Storage",
    "latitude": 33.41,
    "longitude": -112.41,
    "rated_power_mw": 75.0,
    "rated_energy_mwh": 300.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Rattlesnake Ridge Energy Storage LLC",
    "customer_company_name": "United Power, Inc.",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "WACM",
    "point_of_delivery_specific_location": "Point of connection at Primary Meter",
    "contract_service_agreement": "UP Contract",
    "type_of_rate": "FIXED",
    "transaction_count": 3,
    "earliest_trade_date": "2024-06-12",
    "latest_trade_date": "2024-06-12",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2026-01-01",
    "min_price_kw_mo": 16.91,
    "max_price_kw_mo": 16.91,
    "avg_price_kw_mo": 16.91,
    "min_qty_kw": 11553.03,
    "max_qty_kw": 11553.03,
    "avg_qty_kw": 11553.03,
    "total_transaction_charge": 586085.31,
    "eia_plant_name": "Rattlesnake Ridge Battery Storage",
    "latitude": 40.2,
    "longitude": -104.61,
    "rated_power_mw": 11.8,
    "rated_energy_mwh": 47.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Route 66 Energy Storage, LLC",
    "customer_company_name": "Public Service Company of New Mexico",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "CIBOLA_1_ROUTE66",
    "contract_service_agreement": "21800",
    "type_of_rate": "FIXED",
    "transaction_count": 2,
    "earliest_trade_date": "2025-06-02",
    "latest_trade_date": "2025-06-02",
    "earliest_begin_date": "2025-11-26",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 12.12,
    "max_price_kw_mo": 12.52,
    "avg_price_kw_mo": 12.32,
    "min_qty_kw": 8250.0,
    "max_qty_kw": 48600.0,
    "avg_qty_kw": 28425.0,
    "total_transaction_charge": 708565.37,
    "eia_plant_name": null,
    "latitude": null,
    "longitude": null,
    "rated_power_mw": null,
    "rated_energy_mwh": null,
    "eia_technology": null
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Scatter Wash Energy Storage LLC",
    "customer_company_name": "Arizona Public Services Company",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "AZPS",
    "point_of_delivery_specific_location": "Scatter Wash 230kV Switchyard",
    "contract_service_agreement": "APS Agreement",
    "type_of_rate": "FIXED",
    "transaction_count": 6,
    "earliest_trade_date": "2023-04-07",
    "latest_trade_date": "2023-04-07",
    "earliest_begin_date": "2025-10-01",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 15.7,
    "max_price_kw_mo": 15.96,
    "avg_price_kw_mo": 15.83,
    "min_qty_kw": 85000.0,
    "max_qty_kw": 170000.0,
    "avg_qty_kw": 127500.0,
    "total_transaction_charge": 12143100.0,
    "eia_plant_name": "Scatter Wash 1",
    "latitude": 33.71,
    "longitude": -112.08,
    "rated_power_mw": 170.0,
    "rated_energy_mwh": 680.0,
    "eia_technology": "Batteries"
  },
  {
    "gen_type": "Storage",
    "seller_company_name": "Sky Ranch Energy Storage II, LLC",
    "customer_company_name": "Public Service Company of New Mexico",
    "product_name": "CAPACITY",
    "point_of_delivery_balancing_authority": "PNM",
    "point_of_delivery_specific_location": "SUNRANCH_1_SKYRANCHES2",
    "contract_service_agreement": "21801",
    "type_of_rate": "FIXED",
    "transaction_count": 2,
    "earliest_trade_date": "2025-06-02",
    "latest_trade_date": "2025-06-02",
    "earliest_begin_date": "2025-11-03",
    "latest_end_date": "2025-12-31",
    "min_price_kw_mo": 12.42,
    "max_price_kw_mo": 12.83,
    "avg_price_kw_mo": 12.63,
    "min_qty_kw": 93330.0,
    "max_qty_kw": 98810.0,
    "avg_qty_kw": 96070.0,
    "total_transaction_charge": 2427332.33,
    "eia_plant_name": null,
    "latitude": null,
    "longitude": null,
    "rated_power_mw": null,
    "rated_energy_mwh": null,
    "eia_technology": null
  }
];

// ── COMPONENTS ──
const TabButton = ({ active, children, onClick }) => (
  <button onClick={onClick} style={{
    padding: "10px 18px", fontSize: 13,
    fontWeight: active ? 700 : 500,
    fontFamily: "'DM Sans', sans-serif",
    color: active ? C.text : C.textDim,
    background: active ? C.accentDim + "55" : "transparent",
    border: `1px solid ${active ? C.accent + "60" : "transparent"}`,
    borderRadius: 8, cursor: "pointer",
    transition: "all 0.2s ease", whiteSpace: "nowrap",
  }}>{children}</button>
);

const Card = ({ title, subtitle, children, span = false }) => (
  <div style={{
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 12, padding: "20px 22px",
    gridColumn: span ? "1 / -1" : undefined,
  }}>
    {title && <div style={{ marginBottom: 4 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: "'DM Sans', sans-serif" }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, color: C.textDim, marginTop: 2 }}>{subtitle}</div>}
    </div>}
    {children}
  </div>
);

const Stat = ({ label, value, sub, color }) => (
  <div style={{
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 10, padding: "16px 18px", flex: 1, minWidth: 140,
  }}>
    <div style={{ fontSize: 11, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
    <div style={{ fontSize: 28, fontWeight: 800, color: color || C.text, fontFamily: "'DM Mono', monospace", marginTop: 4, lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>{sub}</div>}
  </div>
);

const CustomTooltip = ({ active, payload, label, unit = "" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a2235ee", border: `1px solid ${C.borderLight}`, borderRadius: 8, padding: "10px 14px", fontSize: 12, fontFamily: "'DM Sans', sans-serif", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
      <div style={{ fontWeight: 700, color: C.text, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 2 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color || p.fill }} />
          <span style={{ color: C.textMuted }}>{p.name || p.dataKey}:</span>
          <span style={{ color: C.text, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>
            {typeof p.value === "number" ? p.value.toLocaleString(undefined, {maximumFractionDigits: 2}) : p.value}{unit && ` ${unit}`}
          </span>
        </div>
      ))}
    </div>
  );
};

const CsvDownloadButton = ({ data, filename = "data.csv", columns }) => {
  const handleDownload = () => {
    if (!data || data.length === 0) return;
    const keys = columns || Object.keys(data[0]);
    const header = keys.join(",");
    const rows = data.map(row => keys.map(k => { const v = row[k]; return typeof v === "string" && v.includes(",") ? `"${v}"` : v ?? ""; }).join(","));
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <button onClick={handleDownload} title="Download CSV" style={{
      padding: "4px 10px", fontSize: 11, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
      color: C.textDim, background: "transparent", border: `1px solid ${C.border}`,
      borderRadius: 6, cursor: "pointer",
    }}>↓ CSV</button>
  );
};

// ── SUPPLY/DEMAND CURVE (SVG) ──
const CHART_MARGIN = { top: 24, right: 80, bottom: 52, left: 56 };

function SupplyDemandChart({ data, hoveredId, onHover }) {
  const [mousePos, setMousePos] = useState(null);
  const containerRef = useRef(null);
  const [measuredWidth, setMeasuredWidth] = useState(900);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) setMeasuredWidth(entry.contentRect.width);
    });
    observer.observe(containerRef.current);
    setMeasuredWidth(containerRef.current.offsetWidth);
    return () => observer.disconnect();
  }, []);

  const WIDTH = measuredWidth;
  const HEIGHT = 480;
  const plotW = WIDTH - CHART_MARGIN.left - CHART_MARGIN.right;
  const plotH = HEIGHT - CHART_MARGIN.top - CHART_MARGIN.bottom;

  const { supplyPts, demandPts, maxGW, maxPrice, avgPrice, txnMap } = useMemo(() => {
    const rows = data.filter(d => d.avg_price_kw_mo != null && d.avg_qty_kw != null)
      .map((d, i) => ({ ...d, _id: i }));

    // Supply: sort by price ascending, cumulate from left
    const supply = [...rows].sort((a, b) => a.avg_price_kw_mo - b.avg_price_kw_mo);
    let cum = 0;
    let totalCharge = 0, totalQty = 0;
    const sPts = supply.map(d => {
      const qkw = d.avg_qty_kw;
      const xStart = cum / 1e6;
      cum += qkw;
      totalCharge += d.avg_price_kw_mo * qkw;
      totalQty += qkw;
      return { _id: d._id, x: xStart + qkw / 2e6, y: d.avg_price_kw_mo, qty: qkw, ...d };
    });
    const mGW = cum / 1e6;

    // Demand: mirror each supply point's x from total capacity
    // If supply dot is at x, demand dot is at (totalGW - x), same y
    const dPts = sPts.map(sp => {
      const custType = classifyCustomer(sp.customer_company_name || "");
      return { ...sp, x: mGW - sp.x, custType };
    });

    // Build lookup from _id → { supply point, demand point }
    const tMap = {};
    sPts.forEach(p => { tMap[p._id] = { supply: p }; });
    dPts.forEach(p => { if (tMap[p._id]) tMap[p._id].demand = p; });

    const mPrice = Math.max(...rows.map(d => d.avg_price_kw_mo), 25);
    return { supplyPts: sPts, demandPts: dPts, maxGW: mGW, maxPrice: mPrice, avgPrice: totalQty > 0 ? totalCharge / totalQty : 0, txnMap: tMap };
  }, [data]);

  // Scales
  const xScale = (v) => CHART_MARGIN.left + (v / maxGW) * plotW;
  const yScale = (v) => CHART_MARGIN.top + plotH - (v / (maxPrice * 1.1)) * plotH;

  // Axis ticks
  const xTicks = useMemo(() => {
    const step = maxGW > 2 ? Math.ceil(maxGW / 8) : 0.5;
    const ticks = [];
    for (let v = 0; v <= maxGW + 0.01; v += step) ticks.push(Math.round(v * 10) / 10);
    return ticks;
  }, [maxGW]);

  const yTicks = useMemo(() => {
    const max = maxPrice * 1.1;
    const step = max > 40 ? 20 : max > 20 ? 10 : 5;
    const ticks = [];
    for (let v = 0; v <= max; v += step) ticks.push(v);
    return ticks;
  }, [maxPrice]);

  // Find nearest point on mouse move
  const handleMouseMove = (e) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    setMousePos({ x: e.clientX, y: e.clientY });

    let bestDist = Infinity, bestId = null;
    const checkPt = (p) => {
      const dx = xScale(p.x) - mx;
      const dy = yScale(p.y) - my;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) { bestDist = dist; bestId = p._id; }
    };
    supplyPts.forEach(checkPt);
    demandPts.forEach(checkPt);
    if (onHover) onHover(bestDist < 900 ? bestId : null);
  };

  const hovered = hoveredId != null ? txnMap[hoveredId] : null;

  // Unique legend items
  const genTypes = useMemo(() => [...new Set(supplyPts.map(d => d.gen_type))], [supplyPts]);
  const custTypes = useMemo(() => [...new Set(demandPts.map(d => d.custType))], [demandPts]);

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      {/* Legends */}
      <div style={{ display: "flex", gap: 24, marginBottom: 12, flexWrap: "wrap" }}>
        <div>
          <span style={{ fontSize: 11, color: C.textDim, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginRight: 8 }}>
            Seller | Supply Type
          </span>
          <span style={{ display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
            {genTypes.map(t => (
              <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: C.textMuted }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: genTypeColors[t] || C.textDim, display: "inline-block" }} />
                {t}
              </span>
            ))}
          </span>
        </div>
        <div>
          <span style={{ fontSize: 11, color: C.textDim, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginRight: 8 }}>
            Customer | Buyer Type
          </span>
          <span style={{ display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
            {custTypes.map(t => (
              <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: C.textMuted }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: customerTypeColors[t] || C.textDim, display: "inline-block" }} />
                {t}
              </span>
            ))}
          </span>
        </div>
      </div>

      <svg
        width={WIDTH} height={HEIGHT}
        style={{ overflow: "visible", cursor: "crosshair" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { if (onHover) onHover(null); setMousePos(null); }}
      >
        {/* Grid lines */}
        {yTicks.map(v => (
          <line key={`yg-${v}`} x1={CHART_MARGIN.left} x2={WIDTH - CHART_MARGIN.right}
            y1={yScale(v)} y2={yScale(v)} stroke={C.border} strokeDasharray="3 3" />
        ))}
        {xTicks.map(v => (
          <line key={`xg-${v}`} y1={CHART_MARGIN.top} y2={HEIGHT - CHART_MARGIN.bottom}
            x1={xScale(v)} x2={xScale(v)} stroke={C.border} strokeDasharray="3 3" />
        ))}

        {/* Average price reference line */}
        <line x1={CHART_MARGIN.left} x2={WIDTH - CHART_MARGIN.right}
          y1={yScale(avgPrice)} y2={yScale(avgPrice)} stroke={C.textDim} strokeDasharray="6 4" />
        <text x={WIDTH - CHART_MARGIN.right + 4} y={yScale(avgPrice) + 4}
          fill={C.textMuted} fontSize={10} fontFamily="'DM Mono', monospace">
          Avg. ${avgPrice.toFixed(1)}/kW
        </text>

        {/* X axis */}
        <line x1={CHART_MARGIN.left} x2={WIDTH - CHART_MARGIN.right}
          y1={HEIGHT - CHART_MARGIN.bottom} y2={HEIGHT - CHART_MARGIN.bottom} stroke={C.borderLight} />
        {xTicks.map(v => (
          <text key={`xl-${v}`} x={xScale(v)} y={HEIGHT - CHART_MARGIN.bottom + 18}
            textAnchor="middle" fill={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace">{v}</text>
        ))}
        <text x={CHART_MARGIN.left + plotW / 2} y={HEIGHT - 6}
          textAnchor="middle" fill={C.textMuted} fontSize={12} fontFamily="'DM Sans', sans-serif">
          Cumulative capacity (GW)
        </text>

        {/* Y axis */}
        <line x1={CHART_MARGIN.left} x2={CHART_MARGIN.left}
          y1={CHART_MARGIN.top} y2={HEIGHT - CHART_MARGIN.bottom} stroke={C.borderLight} />
        {yTicks.map(v => (
          <text key={`yl-${v}`} x={CHART_MARGIN.left - 8} y={yScale(v) + 4}
            textAnchor="end" fill={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace">{v}</text>
        ))}

        {/* Supply dots (dimmed when hovering something else) */}
        {supplyPts.map(p => {
          const isHovered = hoveredId === p._id;
          const isDimmed = hoveredId != null && !isHovered;
          return (
            <circle key={`s-${p._id}`}
              cx={xScale(p.x)} cy={yScale(p.y)} r={isHovered ? 7 : 4.5}
              fill={genTypeColors[p.gen_type] || C.textDim}
              opacity={isDimmed ? 0.15 : 0.85}
              stroke={isHovered ? "#fff" : "none"} strokeWidth={isHovered ? 2 : 0}
              style={{ transition: "opacity 0.15s, r 0.15s" }}
            />
          );
        })}

        {/* Demand dots */}
        {demandPts.map(p => {
          const isHovered = hoveredId === p._id;
          const isDimmed = hoveredId != null && !isHovered;
          return (
            <circle key={`d-${p._id}`}
              cx={xScale(p.x)} cy={yScale(p.y)} r={isHovered ? 7 : 4.5}
              fill={customerTypeColors[p.custType] || C.textDim}
              opacity={isDimmed ? 0.15 : 0.85}
              stroke={isHovered ? "#fff" : "none"} strokeWidth={isHovered ? 2 : 0}
              style={{ transition: "opacity 0.15s, r 0.15s" }}
            />
          );
        })}

        {/* Connecting line between hovered pair */}
        {hovered && hovered.supply && hovered.demand && (
          <line
            x1={xScale(hovered.supply.x)} y1={yScale(hovered.supply.y)}
            x2={xScale(hovered.demand.x)} y2={yScale(hovered.demand.y)}
            stroke={C.textMuted} strokeWidth={1} strokeDasharray="4 3" opacity={0.6}
          />
        )}
      </svg>

      {/* Floating tooltip */}
      {hovered && mousePos && (
        <div style={{
          position: "fixed", left: mousePos.x + 16, top: mousePos.y - 20,
          background: "#0d1526f0", border: `1px solid ${C.borderLight}`, borderRadius: 10,
          padding: "14px 18px", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
          boxShadow: "0 12px 40px rgba(0,0,0,0.5)", zIndex: 999, pointerEvents: "none",
          minWidth: 260, maxWidth: 360,
        }}>
          {/* Price & Quantity header */}
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, paddingBottom: 8, borderBottom: `1px solid ${C.border}` }}>
            <div>
              <div style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Price</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.text, fontFamily: "'DM Mono', monospace", lineHeight: 1.1 }}>
                ${hovered.supply.avg_price_kw_mo?.toFixed(2)}
                <span style={{ fontSize: 11, color: C.textDim, fontWeight: 400 }}>/kW-mo</span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Quantity</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.text, fontFamily: "'DM Mono', monospace", lineHeight: 1.1 }}>
                {(hovered.supply.avg_qty_kw / 1000).toFixed(0)}
                <span style={{ fontSize: 11, color: C.textDim, fontWeight: 400 }}> MW</span>
              </div>
            </div>
          </div>

          {/* Seller */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: genTypeColors[hovered.supply.gen_type] || C.textDim, display: "inline-block", flexShrink: 0 }} />
              <span style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600 }}>Seller</span>
              <span style={{ fontSize: 10, color: genTypeColors[hovered.supply.gen_type] || C.textDim, fontWeight: 600 }}>{hovered.supply.gen_type}</span>
            </div>
            <div style={{ fontSize: 12, color: C.text, fontWeight: 600, marginTop: 2, marginLeft: 14 }}>
              {hovered.supply.seller_company_name?.replace(/, LLC| LLC|, Inc\.|, L\.P\./g, "")}
            </div>
          </div>

          {/* Customer */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: customerTypeColors[hovered.demand?.custType] || C.textDim, display: "inline-block", flexShrink: 0 }} />
              <span style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600 }}>Customer</span>
              <span style={{ fontSize: 10, color: customerTypeColors[hovered.demand?.custType] || C.textDim, fontWeight: 600 }}>{hovered.demand?.custType}</span>
            </div>
            <div style={{ fontSize: 12, color: C.text, fontWeight: 600, marginTop: 2, marginLeft: 14 }}>
              {hovered.supply.customer_company_name?.replace(/, LLC| LLC|, Inc\.|, L\.P\./g, "")}
            </div>
          </div>

          {/* Details */}
          <div style={{ marginTop: 8, paddingTop: 6, borderTop: `1px solid ${C.border}`, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontSize: 10, color: C.textDim }}>
              BA: <span style={{ color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{hovered.supply.point_of_delivery_balancing_authority}</span>
            </div>
            <div style={{ fontSize: 10, color: C.textDim }}>
              Product: <span style={{ color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{hovered.supply.product_name}</span>
            </div>
            {hovered.supply.rated_power_mw && (
              <div style={{ fontSize: 10, color: C.textDim }}>
                Rated: <span style={{ color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{hovered.supply.rated_power_mw} MW</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// (legacy tooltip kept for other tabs)
const CurveTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{
      background: "#1a2235ee", border: `1px solid ${C.borderLight}`, borderRadius: 8,
      padding: "10px 14px", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)", maxWidth: 320,
    }}>
      <div style={{ fontWeight: 700, color: C.text, marginBottom: 4 }}>{d.seller || d.customer}</div>
      <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
        <div>
          <span style={{ color: C.textDim }}>Price: </span>
          <span style={{ color: C.text, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>
            ${d.price?.toFixed(2)}/kW-mo
          </span>
        </div>
        <div>
          <span style={{ color: C.textDim }}>Qty: </span>
          <span style={{ color: C.text, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>
            {(d.qty / 1000).toFixed(0)} MW
          </span>
        </div>
      </div>
      <div style={{ marginTop: 2 }}>
        <span style={{ color: C.textDim }}>{d.side === "supply" ? "Type" : "Buyer"}: </span>
        <span style={{ color: d.color, fontWeight: 600 }}>{d.category}</span>
      </div>
    </div>
  );
};


// ── WECC STATE BORDERS (Natural Earth 110m, equirectangular projection) ──
const WECC_PROJ = { latMin: 29, latMax: 49, lonMin: -125, lonMax: -100 };
const WECC_STATES = [{"name":"Arizona","d":"M255.3,300.0L255.2,441.7L222.8,441.7L204.1,432.4L163.0,412.7L164.4,407.1L167.6,406.1L168.5,403.9L167.6,399.3L165.4,399.1L164.4,389.8L167.6,386.3L168.0,382.6L167.4,376.7L169.4,372.3L171.9,370.6L173.8,367.4L170.7,363.8L168.5,357.2L165.8,353.1L165.8,350.0L166.8,346.5L166.5,341.9L165.1,337.1L164.2,322.4L170.1,321.5L172.0,324.5L173.6,324.4L175.2,320.1L175.2,300.0L232.0,299.9L255.3,300.0Z"},{"name":"California","d":"M28.3,174.8L41.9,174.7L63.4,175.1L80.0,175.1L80.1,218.4L80.0,250.0L100.6,272.5L120.0,294.5L135.4,312.5L146.4,325.7L165.8,350.0L165.8,353.1L168.5,357.2L170.7,363.8L173.8,367.4L171.9,370.6L169.4,372.3L167.4,376.7L168.0,382.6L167.6,386.3L164.4,389.8L165.4,399.1L167.6,399.3L168.5,403.9L167.6,406.1L164.4,407.1L143.2,409.4L126.0,411.6L124.0,408.3L124.0,403.1L122.7,396.9L120.5,392.6L115.5,386.5L109.1,380.9L107.8,382.4L105.4,381.5L105.7,379.0L102.9,373.9L99.2,375.0L92.5,371.3L91.5,368.3L87.1,364.6L82.0,364.8L77.8,363.1L72.4,363.8L69.6,360.5L70.2,353.5L69.3,352.4L69.9,347.5L65.7,343.8L65.5,338.7L63.9,338.5L61.3,334.1L59.5,333.1L58.7,330.4L52.5,320.1L49.6,317.1L49.0,309.0L50.3,309.7L51.4,304.9L49.1,300.5L46.3,301.1L42.6,297.1L41.3,294.0L41.6,291.0L39.7,287.0L39.7,280.4L42.7,280.4L41.5,271.2L40.2,272.2L39.9,276.7L36.8,277.7L33.0,274.3L32.4,268.4L29.9,263.7L26.7,260.8L24.9,257.5L20.2,251.1L21.0,249.2L18.8,240.8L19.8,236.2L18.4,229.2L14.2,222.4L10.2,218.5L9.4,214.0L13.5,203.1L14.2,199.4L13.5,196.5L14.9,188.9L13.6,182.1L11.9,180.5L12.6,175.0L28.3,174.8Z"},{"name":"Colorado","d":"M273.3,199.9L308.3,200.0L335.2,199.9L367.1,199.9L367.1,225.0L367.3,300.1L352.0,300.0L330.6,300.1L290.1,300.1L281.3,300.0L255.3,300.0L255.3,270.8L255.1,268.1L255.1,246.9L255.2,200.0L273.3,199.9Z"},{"name":"Idaho","d":"M143.2,-0.0L143.2,25.6L148.4,32.6L148.5,39.4L151.6,42.4L154.8,43.5L155.2,45.3L161.1,52.0L161.8,54.8L166.0,57.4L166.2,59.0L170.8,58.9L168.6,68.2L168.1,74.1L169.8,77.9L166.9,80.6L168.0,83.2L167.3,86.0L170.7,88.6L174.6,85.2L176.2,82.4L179.1,84.9L178.6,86.9L180.2,91.7L182.8,96.8L184.8,98.6L184.7,103.4L186.5,105.4L189.9,105.7L192.0,113.8L193.8,115.1L195.5,112.8L200.5,113.0L204.1,110.8L206.3,112.0L210.1,110.9L210.9,112.3L214.1,111.3L217.8,106.1L220.4,110.5L223.2,113.1L223.2,175.0L205.4,175.1L175.3,175.1L127.6,175.0L127.6,129.2L129.7,121.0L128.3,119.0L125.3,118.6L124.1,115.1L127.4,106.2L129.0,105.4L130.7,101.7L130.4,99.4L132.3,96.4L133.2,92.0L136.6,84.6L135.3,81.2L131.5,79.4L129.3,75.2L129.2,70.8L127.1,66.4L127.4,64.3L127.3,30.9L127.5,-0.0L143.2,-0.0Z"},{"name":"Montana","d":"M335.2,-0.0L335.3,28.5L335.2,76.4L335.3,100.1L335.1,100.1L305.4,99.9L254.7,99.9L223.2,99.9L223.2,113.1L220.4,110.5L217.8,106.1L214.1,111.3L210.9,112.3L210.1,110.9L206.3,112.0L204.1,110.8L200.5,113.0L195.5,112.8L193.8,115.1L192.0,113.8L189.9,105.7L186.5,105.4L184.7,103.4L184.8,98.6L182.8,96.8L180.2,91.7L178.6,86.9L179.1,84.9L176.2,82.4L174.6,85.2L170.7,88.6L167.3,86.0L168.0,83.2L166.9,80.6L169.8,77.9L168.1,74.1L168.6,68.2L170.8,58.9L166.2,59.0L166.0,57.4L161.8,54.8L161.1,52.0L155.2,45.3L154.8,43.5L151.6,42.4L148.5,39.4L148.4,32.6L143.2,25.6L143.2,-0.0L216.0,0.1L248.7,-0.0L335.2,-0.0Z"},{"name":"Nebraska","d":"M346.8,149.9L374.0,150.1L424.0,150.1L424.5,151.3L432.8,155.8L434.7,153.3L437.0,153.9L444.5,153.9L452.9,158.6L454.0,162.1L456.9,162.8L459.8,174.0L462.0,175.7L463.0,180.0L462.0,183.1L462.5,186.5L465.3,188.7L465.2,195.0L466.8,200.6L465.9,207.0L467.7,210.3L471.2,218.4L475.1,225.0L369.5,225.0L367.1,225.0L367.1,199.9L335.2,199.9L335.2,149.9L346.8,149.9Z"},{"name":"Nevada","d":"M127.6,175.0L175.3,175.1L175.2,300.0L175.2,320.1L173.6,324.4L172.0,324.5L170.1,321.5L164.2,322.4L165.1,337.1L166.5,341.9L166.8,346.5L165.8,350.0L146.4,325.7L135.4,312.5L120.0,294.5L100.6,272.5L80.0,250.0L80.1,218.4L80.0,175.1L100.8,175.3L127.6,175.0Z"},{"name":"New Mexico","d":"M281.3,300.0L290.1,300.1L330.6,300.1L352.0,300.0L352.0,312.5L351.4,312.5L351.3,374.6L350.9,399.9L350.9,425.0L294.1,425.0L293.7,427.5L295.5,430.3L268.6,430.3L268.6,441.7L255.2,441.7L255.3,300.0L281.3,300.0Z"},{"name":"Oregon","d":"M28.6,70.6L30.1,70.4L33.5,73.0L35.0,76.0L35.8,83.5L44.0,86.3L51.1,82.3L55.4,81.9L60.5,83.2L61.0,84.9L69.8,81.3L71.9,82.6L76.6,81.9L80.6,79.4L87.6,77.2L94.0,76.7L96.2,75.0L129.3,75.2L131.5,79.4L135.3,81.2L136.6,84.6L133.2,92.0L132.3,96.4L130.4,99.4L130.7,101.7L129.0,105.4L127.4,106.2L124.1,115.1L125.3,118.6L128.3,119.0L129.7,121.0L127.6,129.2L127.6,175.0L100.8,175.3L80.0,175.1L63.4,175.1L41.9,174.7L28.3,174.8L12.6,175.0L10.3,172.1L9.1,164.0L9.3,158.4L7.1,154.0L8.7,149.9L9.9,143.2L12.2,136.1L13.3,129.8L15.0,108.6L14.8,105.7L16.4,96.4L17.0,83.5L16.1,76.4L16.9,72.2L23.3,68.5L26.1,71.3L28.6,70.6Z"},{"name":"South Dakota","d":"M335.2,76.4L455.0,76.7L454.7,79.5L450.3,84.9L453.1,89.7L456.8,92.6L456.8,137.5L454.7,138.0L455.6,140.1L455.0,144.4L457.0,146.9L455.8,148.7L455.3,153.6L453.9,157.3L456.9,162.8L454.0,162.1L452.9,158.6L444.5,153.9L437.0,153.9L434.7,153.3L432.8,155.8L424.5,151.3L424.0,150.1L374.0,150.1L346.8,149.9L335.2,149.9L335.1,100.1L335.3,100.1L335.2,76.4Z"},{"name":"Texas","d":"M371.0,312.5L400.0,312.5L400.0,360.9L401.2,360.7L404.8,365.4L406.7,364.6L411.8,364.9L413.0,369.7L416.2,369.4L419.7,371.6L422.9,371.3L424.2,373.4L426.2,371.1L429.3,372.2L430.6,374.9L432.9,375.3L434.1,378.7L436.9,375.4L440.7,377.4L442.1,379.4L443.9,378.5L445.2,381.6L449.2,376.0L450.4,378.9L453.9,378.9L457.2,380.6L458.4,382.8L461.6,379.0L465.0,377.8L466.6,379.1L470.4,376.7L471.2,378.0L475.4,378.2L476.4,376.0L480.5,378.5L482.1,381.3L488.2,384.1L489.9,386.4L493.1,385.2L495.3,386.3L495.3,399.5L495.3,425.1L498.8,430.6L498.9,436.1L503.3,446.2L503.6,451.6L501.9,458.0L500.3,460.6L500.9,464.0L499.7,466.6L500.9,471.4L497.2,480.3L498.6,482.8L496.0,482.9L487.6,486.3L484.7,484.4L484.1,480.3L482.0,483.2L480.5,482.5L479.7,486.1L481.4,487.6L481.7,492.2L478.7,497.2L473.9,503.3L464.2,509.9L463.3,508.8L460.4,510.4L460.3,508.9L456.3,510.0L454.5,506.9L453.4,507.6L457.6,514.0L454.5,516.1L451.6,514.8L451.2,519.3L447.6,524.0L443.9,532.6L441.5,541.7L439.8,541.0L439.3,544.3L441.2,543.4L440.3,550.0L439.1,550.3L439.0,554.0L440.5,556.0L440.9,563.6L442.7,566.2L443.1,571.0L444.5,575.2L439.6,577.8L437.6,574.5L433.8,573.3L428.8,573.6L424.5,569.5L421.3,569.0L418.8,565.8L415.5,564.7L413.2,561.5L411.7,554.0L408.8,549.5L409.2,545.6L407.9,541.5L408.3,538.0L406.3,534.0L404.6,533.6L401.9,530.0L401.1,525.5L398.7,521.4L395.3,518.0L393.6,510.4L392.0,508.4L389.9,502.4L389.2,497.4L387.2,493.9L383.8,490.7L383.0,488.5L379.8,486.6L377.4,481.1L370.4,479.9L366.2,480.2L362.6,478.3L361.8,480.9L357.9,481.7L355.0,486.9L353.3,495.2L352.3,495.4L350.1,500.3L347.5,500.4L343.6,496.6L333.7,490.5L331.7,487.2L327.9,484.0L325.2,476.9L325.0,470.5L322.3,465.3L321.7,460.7L319.9,457.9L313.7,453.6L310.4,447.9L307.6,445.8L304.7,440.9L300.7,438.3L297.9,431.7L295.5,430.3L293.7,427.5L294.1,425.0L350.9,425.0L350.9,399.9L351.3,374.6L351.4,312.5L352.0,312.5L371.0,312.5Z"},{"name":"Utah","d":"M205.4,175.1L223.2,175.0L223.2,200.0L255.2,200.0L255.1,246.9L255.1,268.1L255.3,270.8L255.3,300.0L232.0,299.9L175.2,300.0L175.3,175.1L205.4,175.1Z"},{"name":"Washington","d":"M127.5,-0.0L127.3,30.9L127.4,64.3L127.1,66.4L129.2,70.8L129.3,75.2L96.2,75.0L94.0,76.7L87.6,77.2L80.6,79.4L76.6,81.9L71.9,82.6L69.8,81.3L61.0,84.9L60.5,83.2L55.4,81.9L51.1,82.3L44.0,86.3L35.8,83.5L35.0,76.0L33.5,73.0L30.1,70.4L28.6,70.6L26.1,71.3L23.3,68.5L20.4,67.5L18.0,69.0L14.9,66.8L15.6,63.4L17.7,61.6L14.4,56.4L12.2,42.9L10.9,41.1L9.2,31.5L6.0,27.8L4.7,20.4L6.4,15.5L9.7,17.8L16.3,20.9L20.7,20.8L25.2,22.0L29.4,20.8L31.4,23.0L35.2,22.9L37.8,28.3L39.7,27.9L40.1,35.3L41.2,42.0L42.8,41.3L41.2,35.6L41.7,30.0L44.3,24.2L42.2,21.9L42.0,17.8L40.4,13.3L41.2,10.0L40.2,6.2L37.6,5.6L35.3,2.7L35.9,-0.0L127.5,-0.0Z M36.5,17.2L38.6,16.2L38.3,21.2L35.7,19.3L36.5,17.2Z M31.6,10.4L33.4,7.1L35.7,11.1L35.0,14.5L31.3,13.5L31.6,10.4Z"},{"name":"Wyoming","d":"M254.7,99.9L305.4,99.9L335.1,100.1L335.2,149.9L335.2,199.9L308.3,200.0L273.3,199.9L255.2,200.0L223.2,200.0L223.2,175.0L223.2,113.1L223.2,99.9L254.7,99.9Z"}];

// ── WECC MAP COMPONENT ──
function WECCMap({ data, hoveredId, onHover }) {
  const containerRef = useRef(null);
  const [measuredWidth, setMeasuredWidth] = useState(400);
  const [mousePos, setMousePos] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) setMeasuredWidth(entry.contentRect.width);
    });
    observer.observe(containerRef.current);
    setMeasuredWidth(containerRef.current.offsetWidth);
    return () => observer.disconnect();
  }, []);

  const W = measuredWidth;
  const H = W * 1.15;  // aspect ratio for WECC region

  const lonToX = (lon) => (lon - WECC_PROJ.lonMin) / (WECC_PROJ.lonMax - WECC_PROJ.lonMin) * W;
  const latToY = (lat) => (1 - (lat - WECC_PROJ.latMin) / (WECC_PROJ.latMax - WECC_PROJ.latMin)) * H;

  // Projects with coordinates, deduplicated by seller
  const projects = useMemo(() => {
    const seen = new Map();
    data.forEach((d, i) => {
      if (d.latitude == null || d.longitude == null) return;
      const key = d.seller_company_name;
      if (!seen.has(key)) {
        seen.set(key, {
          _id: i,
          seller: key,
          lat: d.latitude,
          lon: d.longitude,
          mw: d.rated_power_mw || 10,
          genType: d.gen_type,
          name: d.eia_plant_name || key.replace(/, LLC| LLC|, Inc\.|, L\.P\./g, ""),
        });
      }
    });
    return [...seen.values()];
  }, [data]);

  // Map from seller_company_name to all _ids in data (for hover matching)
  const sellerToIds = useMemo(() => {
    const m = {};
    data.forEach((d, i) => {
      if (!m[d.seller_company_name]) m[d.seller_company_name] = [];
      m[d.seller_company_name].push(i);
    });
    return m;
  }, [data]);

  // Reverse: which project is hovered via chart?
  const hoveredSeller = useMemo(() => {
    if (hoveredId == null) return null;
    const d = data[hoveredId];
    return d ? d.seller_company_name : null;
  }, [hoveredId, data]);

  // Circle radius: sqrt scale, 4px at 10MW, 16px at 600MW
  const rScale = (mw) => Math.max(4, Math.min(18, Math.sqrt(mw / 10) * 4));

  const handleMouseMove = (e) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    setMousePos({ x: e.clientX, y: e.clientY });

    let bestDist = Infinity, bestSeller = null;
    projects.forEach(p => {
      const dx = lonToX(p.lon) - mx;
      const dy = latToY(p.lat) - my;
      const dist = dx * dx + dy * dy;
      const r = rScale(p.mw);
      if (dist < bestDist && dist < (r + 15) * (r + 15)) {
        bestDist = dist;
        bestSeller = p.seller;
      }
    });
    // Set hover to first _id for this seller
    if (bestSeller && sellerToIds[bestSeller]) {
      onHover(sellerToIds[bestSeller][0]);
    } else {
      onHover(null);
    }
  };

  const hoveredProject = hoveredSeller ? projects.find(p => p.seller === hoveredSeller) : null;

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <svg width={W} height={H} style={{ overflow: "visible", cursor: "crosshair" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { onHover(null); setMousePos(null); }}>

        {/* State borders */}
        {WECC_STATES.map(s => (
          <path key={s.name} d={s.d} fill={C.card} stroke={C.borderLight} strokeWidth={0.8}
            style={{ transform: `scale(${W/400}, ${H/500})`, transformOrigin: "0 0" }} />
        ))}

        {/* Project circles */}
        {projects.map(p => {
          const isHovered = hoveredSeller === p.seller;
          const isDimmed = hoveredId != null && !isHovered;
          const r = rScale(p.mw);
          return (
            <circle key={p.seller}
              cx={lonToX(p.lon)} cy={latToY(p.lat)} r={isHovered ? r + 3 : r}
              fill={genTypeColors[p.genType] || C.textDim}
              opacity={isDimmed ? 0.15 : 0.8}
              stroke={isHovered ? "#fff" : C.card} strokeWidth={isHovered ? 2.5 : 1}
              style={{ transition: "opacity 0.15s" }}
            />
          );
        })}

        {/* Labels for hovered project */}
        {hoveredProject && (
          <text
            x={lonToX(hoveredProject.lon)} y={latToY(hoveredProject.lat) - rScale(hoveredProject.mw) - 6}
            textAnchor="middle" fill={C.text} fontSize={11} fontWeight={600}
            fontFamily="'DM Sans', sans-serif"
            style={{ pointerEvents: "none" }}>
            {hoveredProject.name}
          </text>
        )}
      </svg>

      {/* Tooltip when hovering map (only if chart tooltip is not showing) */}
      {hoveredProject && mousePos && (
        <div style={{
          position: "fixed", left: mousePos.x + 16, top: mousePos.y - 20,
          background: "#0d1526f0", border: `1px solid ${C.borderLight}`, borderRadius: 10,
          padding: "10px 14px", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
          boxShadow: "0 12px 40px rgba(0,0,0,0.5)", zIndex: 999, pointerEvents: "none",
          minWidth: 180,
        }}>
          <div style={{ fontWeight: 700, color: C.text, marginBottom: 4 }}>{hoveredProject.name}</div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 2 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: genTypeColors[hoveredProject.genType] || C.textDim, display: "inline-block" }} />
            <span style={{ color: genTypeColors[hoveredProject.genType] || C.textDim, fontWeight: 600, fontSize: 11 }}>{hoveredProject.genType}</span>
          </div>
          <div style={{ color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>
            {hoveredProject.mw.toLocaleString()} MW
          </div>
        </div>
      )}
    </div>
  );
}

// ── TAB: OVERVIEW ──
function OverviewTab() {
  const data = RAW_DATA;

  const totalMW = useMemo(() => {
    const seen = new Set();
    let total = 0;
    data.forEach(d => {
      if (d.rated_power_mw && !seen.has(d.seller_company_name)) {
        seen.add(d.seller_company_name);
        total += d.rated_power_mw;
      }
    });
    return total;
  }, []);

  const totalGW = useMemo(() => data.filter(d => d.avg_qty_kw != null).reduce((s, d) => s + d.avg_qty_kw, 0) / 1e6, []);
  const uniqueSellers = useMemo(() => new Set(data.map(d => d.seller_company_name)).size, []);

  const weightedAvgPrice = useMemo(() => {
    let tc = 0, tq = 0;
    data.filter(d => d.avg_price_kw_mo != null && d.avg_qty_kw != null).forEach(d => {
      tc += d.avg_price_kw_mo * d.avg_qty_kw; tq += d.avg_qty_kw;
    });
    return tq > 0 ? tc / tq : 0;
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Stat label="Capacity-Wtd Avg" value={`$${weightedAvgPrice.toFixed(2)}`} sub="$/kW-month" color={C.green} />
        <Stat label="Total Contracted" value={`${totalGW.toFixed(2)} GW`} sub="Average quantity" color={C.accent} />
        <Stat label="Projects" value={uniqueSellers} sub="Unique sellers" />
        <Stat label="Total Rated (EIA)" value={`${(totalMW / 1000).toFixed(1)} GW`} sub="Nameplate capacity" />
      </div>

      <div style={{ width: "50%" }}>
        <Card>
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text, fontFamily: "'DM Sans', sans-serif" }}>
              Capacity contract supply curve
            </div>
            <div style={{ fontSize: 12, color: C.textDim, marginTop: 2 }}>
              Each transaction appears as a pair of points — supply (left, by seller type) and demand (right, by customer type). Hover to highlight pairs.
            </div>
          </div>
          <SupplyDemandChart data={data} />
        </Card>
      </div>
    </div>
  );
}

// ── TAB: BY GEN TYPE ──
function GenTypeTab() {
  const data = RAW_DATA;
  const byType = useMemo(() => {
    const map = {};
    data.forEach(d => {
      if (!map[d.gen_type]) map[d.gen_type] = { name: d.gen_type, totalCharge: 0, avgPrice: 0, count: 0, priceSum: 0, totalMW: 0, sellers: new Set() };
      map[d.gen_type].totalCharge += d.total_transaction_charge || 0;
      if (d.avg_price_kw_mo != null) { map[d.gen_type].priceSum += d.avg_price_kw_mo; map[d.gen_type].count++; }
      if (d.rated_power_mw && !map[d.gen_type].sellers.has(d.seller_company_name)) {
        map[d.gen_type].sellers.add(d.seller_company_name);
        map[d.gen_type].totalMW += d.rated_power_mw;
      }
    });
    return Object.values(map).map(d => ({ ...d, avgPrice: d.count ? Math.round(d.priceSum / d.count * 100) / 100 : 0, sellers: d.sellers.size })).sort((a, b) => b.totalCharge - a.totalCharge);
  }, []);

  const pieData = useMemo(() => byType.filter(d => d.totalMW > 0).map(d => ({ name: d.name, value: Math.round(d.totalMW) })), [byType]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card title="Avg Price by Generation Type" subtitle="$/kW-month">
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <CsvDownloadButton data={byType} filename="price-by-type.csv" columns={["name","avgPrice","count"]} />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byType} margin={{ top: 16, right: 20, bottom: 8, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="name" stroke={C.textDim} fontSize={10} fontFamily="'DM Mono', monospace" />
              <YAxis stroke={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace" unit=" $/kW" />
              <Tooltip content={<CustomTooltip unit="$/kW-mo" />} />
              <Bar dataKey="avgPrice" name="Avg Price" radius={[4, 4, 0, 0]} barSize={36}>
                {byType.map((d, i) => <Cell key={i} fill={genTypeColors[d.name] || C.textDim} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Capacity Share by Type" subtitle="EIA 860M rated MW">
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <CsvDownloadButton data={pieData} filename="capacity-share.csv" />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={95} innerRadius={45} dataKey="value" nameKey="name" paddingAngle={2}
                label={({ name, value }) => `${name}: ${value} MW`}
                labelLine={{ stroke: C.textDim }} fontSize={10} fontFamily="'DM Mono', monospace">
                {pieData.map((d, i) => <Cell key={i} fill={genTypeColors[d.name] || seriesColors[i]} stroke={C.card} strokeWidth={2} />)}
              </Pie>
              <Tooltip content={<CustomTooltip unit="MW" />} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Summary by Generation Type" span>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
            <thead>
              <tr>{["Type", "Sellers", "Contracts", "Avg $/kW-mo", "Total MW", "Total Charge ($)"].map(h =>
                <th key={h} style={{ padding: "8px 10px", borderBottom: `1px solid ${C.borderLight}`, color: C.textDim, fontWeight: 600, textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
              )}</tr>
            </thead>
            <tbody>
              {byType.map((d, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "transparent" : C.bg + "60" }}>
                  <td style={{ padding: "7px 10px", color: genTypeColors[d.name] || C.text, fontWeight: 600 }}>
                    <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: genTypeColors[d.name] || C.textDim, marginRight: 8 }} />
                    {d.name}
                  </td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{d.sellers}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{d.count}</td>
                  <td style={{ padding: "7px 10px", color: C.text, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>${d.avgPrice.toFixed(2)}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{d.totalMW.toLocaleString()}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>${d.totalCharge.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ── TAB: BY REGION ──
function RegionTab() {
  const data = RAW_DATA;
  const byBA = useMemo(() => {
    const map = {};
    data.forEach(d => {
      const ba = d.point_of_delivery_balancing_authority;
      if (!map[ba]) map[ba] = { name: ba, totalCharge: 0, avgPrice: 0, count: 0, priceSum: 0, totalMW: 0, sellers: new Set() };
      map[ba].totalCharge += d.total_transaction_charge || 0;
      if (d.avg_price_kw_mo != null) { map[ba].priceSum += d.avg_price_kw_mo; map[ba].count++; }
      if (d.rated_power_mw && !map[ba].sellers.has(d.seller_company_name)) {
        map[ba].sellers.add(d.seller_company_name);
        map[ba].totalMW += d.rated_power_mw;
      }
    });
    return Object.values(map).map(d => ({ ...d, avgPrice: d.count ? Math.round(d.priceSum / d.count * 100) / 100 : 0, sellers: d.sellers.size })).sort((a, b) => b.totalMW - a.totalMW);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card title="Capacity by Balancing Authority" subtitle="EIA 860M rated MW">
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <CsvDownloadButton data={byBA} filename="capacity-by-ba.csv" columns={["name","totalMW","sellers"]} />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byBA} margin={{ top: 16, right: 20, bottom: 8, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="name" stroke={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace" />
              <YAxis stroke={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace" unit=" MW" />
              <Tooltip content={<CustomTooltip unit="MW" />} />
              <Bar dataKey="totalMW" name="Rated MW" fill={C.accent} radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Avg Price by Balancing Authority" subtitle="$/kW-month">
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <CsvDownloadButton data={byBA} filename="price-by-ba.csv" columns={["name","avgPrice","count"]} />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byBA} margin={{ top: 16, right: 20, bottom: 8, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="name" stroke={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace" />
              <YAxis stroke={C.textDim} fontSize={11} fontFamily="'DM Mono', monospace" unit=" $" />
              <Tooltip content={<CustomTooltip unit="$/kW-mo" />} />
              <Bar dataKey="avgPrice" name="Avg Price" fill={C.green} radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Regional Summary" span>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
            <thead>
              <tr>{["BA", "Sellers", "Contracts", "Avg $/kW-mo", "Total MW", "Total Charge ($)"].map(h =>
                <th key={h} style={{ padding: "8px 10px", borderBottom: `1px solid ${C.borderLight}`, color: C.textDim, fontWeight: 600, textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
              )}</tr>
            </thead>
            <tbody>
              {byBA.map((d, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "transparent" : C.bg + "60" }}>
                  <td style={{ padding: "7px 10px", color: C.accent, fontWeight: 700, fontFamily: "'DM Mono', monospace" }}>{d.name}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{d.sellers}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{d.count}</td>
                  <td style={{ padding: "7px 10px", color: C.text, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>${d.avgPrice.toFixed(2)}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{d.totalMW.toLocaleString()}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>${d.totalCharge.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ── TAB: DATA TABLE ──
function DataTableTab() {
  const data = RAW_DATA;
  const [sortKey, setSortKey] = useState("total_transaction_charge");
  const [sortAsc, setSortAsc] = useState(false);
  const [filter, setFilter] = useState("");

  const filtered = useMemo(() => {
    let d = [...data];
    if (filter) d = d.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(filter.toLowerCase())));
    d.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      return sortAsc ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    return d;
  }, [sortKey, sortAsc, filter]);

  const cols = [
    { key: "gen_type", label: "Type", w: 90 },
    { key: "seller_company_name", label: "Seller", w: 200 },
    { key: "customer_company_name", label: "Customer", w: 180 },
    { key: "point_of_delivery_balancing_authority", label: "BA", w: 50 },
    { key: "product_name", label: "Product", w: 90 },
    { key: "avg_price_kw_mo", label: "Avg $/kW-mo", w: 100, mono: true, fmt: v => v != null ? `$${v.toFixed(2)}` : "—" },
    { key: "avg_qty_kw", label: "Avg kW", w: 90, mono: true, fmt: v => v != null ? v.toLocaleString(undefined, {maximumFractionDigits: 0}) : "—" },
    { key: "rated_power_mw", label: "MW (EIA)", w: 80, mono: true, fmt: v => v != null ? v.toLocaleString() : "—" },
    { key: "total_transaction_charge", label: "Total Charge", w: 120, mono: true, fmt: v => v != null ? `$${v.toLocaleString(undefined, {maximumFractionDigits: 0})}` : "—" },
  ];

  const handleSort = (key) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter..."
          style={{ padding: "8px 14px", fontSize: 12, background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontFamily: "'DM Sans', sans-serif", width: 260 }} />
        <span style={{ fontSize: 12, color: C.textDim }}>{filtered.length} rows</span>
        <div style={{ marginLeft: "auto" }}>
          <CsvDownloadButton data={filtered} filename="ferc-eqr-capacity-data.csv" />
        </div>
      </div>
      <Card span>
        <div style={{ overflowX: "auto", maxHeight: 600 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
            <thead>
              <tr>{cols.map(c =>
                <th key={c.key} onClick={() => handleSort(c.key)} style={{
                  padding: "8px 10px", borderBottom: `1px solid ${C.borderLight}`, color: sortKey === c.key ? C.text : C.textDim,
                  fontWeight: 600, textAlign: "left", fontSize: 11, cursor: "pointer", whiteSpace: "nowrap",
                  minWidth: c.w, position: "sticky", top: 0, background: C.card, zIndex: 1,
                }}>{c.label} {sortKey === c.key ? (sortAsc ? "↑" : "↓") : ""}</th>
              )}</tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "transparent" : C.bg + "60" }}>
                  {cols.map(c => (
                    <td key={c.key} style={{
                      padding: "7px 10px",
                      color: c.key === "gen_type" ? (genTypeColors[row[c.key]] || C.textMuted) : (c.mono ? C.text : C.textMuted),
                      fontFamily: c.mono ? "'DM Mono', monospace" : "'DM Sans', sans-serif",
                      fontWeight: c.key === "gen_type" ? 600 : 400,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: c.w,
                    }}>
                      {c.fmt ? c.fmt(row[c.key]) : (row[c.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ── TABS CONFIG ──
const TABS = [
  { id: "overview", label: "Overview", icon: "◉" },
  { id: "gentype", label: "By Generation Type", icon: "◎" },
  { id: "region", label: "By Region", icon: "⊞" },
  { id: "table", label: "Data Table", icon: "▣" },
];

// ── MAIN ──
export default function FERCCapacityDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans', sans-serif", padding: "24px 28px" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: C.accent, textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Mono', monospace" }}>FERC EQR</span>
          <span style={{ fontSize: 11, color: C.textDim, fontFamily: "'DM Mono', monospace" }}>WECC Region · Capacity & Tolling</span>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.02em" }}>
          Capacity Contract Analysis
        </h1>
        <p style={{ fontSize: 13, color: C.textDim, margin: "6px 0 0 0", maxWidth: 700, lineHeight: 1.5 }}>
          FERC Electric Quarterly Report capacity and tolling energy contracts across AZPS, PNM, PACE, WACM, and WALC balancing authorities. Prices normalized to $/kW-month, enriched with EIA 860M plant data.
        </p>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 20, overflowX: "auto", paddingBottom: 4, borderBottom: `1px solid ${C.border}` }}>
        {TABS.map(tab => (
          <TabButton key={tab.id} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>
            <span style={{ marginRight: 6 }}>{tab.icon}</span>{tab.label}
          </TabButton>
        ))}
      </div>
      {activeTab === "overview" && <OverviewTab />}
      {activeTab === "gentype" && <GenTypeTab />}
      {activeTab === "region" && <RegionTab />}
      {activeTab === "table" && <DataTableTab />}
      <div style={{ marginTop: 32, padding: "16px 0", borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 10, color: C.textDim, fontFamily: "'DM Mono', monospace" }}>Source: FERC EQR, EIA Form 860M (January 2026)</div>
        <div style={{ fontSize: 10, color: C.textDim, fontFamily: "'DM Mono', monospace" }}>Modo Energy · Internal Analysis</div>
      </div>
    </div>
  );
}
