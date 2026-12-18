import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type {
  Property,
  Unit,
  Tenant,
  Lease,
  RentCharge,
  Vendor,
  WorkOrder,
  Application,
  NewProperty,
  NewUnit,
  NewTenant,
  NewLease,
  NewWorkOrder,
  NewVendor,
  NewApplication,
  DocumentRecord,
  LedgerBlockRecord,
} from "../types";

export interface AppSettings {
  default_rent_due_day: number;
  late_fee_amount: number;
  late_fee_grace_days: number;
  currency: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  default_rent_due_day: 1,
  late_fee_amount: 500,
  late_fee_grace_days: 5,
  currency: "INR",
};

function parseSettings(raw: Record<string, string>): AppSettings {
  const num = (key: keyof AppSettings, fallback: number) => {
    const v = parseFloat(raw[key]);
    return Number.isFinite(v) ? v : fallback;
  };
  return {
    default_rent_due_day: num("default_rent_due_day", DEFAULT_SETTINGS.default_rent_due_day),
    late_fee_amount: num("late_fee_amount", DEFAULT_SETTINGS.late_fee_amount),
    late_fee_grace_days: num("late_fee_grace_days", DEFAULT_SETTINGS.late_fee_grace_days),
    currency: raw.currency || DEFAULT_SETTINGS.currency,
  };
}

export function useAppState(userRole?: string | null, userId?: number | null) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lookup loaders ─────────────────────────────────────────────────

  const refreshLookups = useCallback(async () => {
    // Only landlord/admin roles fetch back-office lookups; clear on logout or tenant role (no leak)
    if (userRole !== "landlord" && userRole !== "admin") {
      setProperties([]);
      setVendors([]);
      setSettings(DEFAULT_SETTINGS);
      return;
    }
    const [props, vens, st] = await Promise.all([
      api<{ properties: Property[] }>("GET", "/api/properties").catch(() => ({ properties: [] })),
      api<{ vendors: Vendor[] }>("GET", "/api/vendors").catch(() => ({ vendors: [] })),
      api<{ settings: Record<string, string> }>("GET", "/api/settings").catch(() => ({ settings: {} })),
    ]);
    setProperties(props.properties);
    setVendors(vens.vendors);
    setSettings(parseSettings(st.settings));
  }, [userRole]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const body: Record<string, string> = {};
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined) body[k] = String(v);
    }
    const res = await api<{ settings: Record<string, string> }>("PUT", "/api/settings", body);
    setSettings(parseSettings(res.settings));
  }, []);

  // Sync on auth change, window focus, and cross-tab BroadcastChannel
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        await refreshLookups();
      } catch (err) {
        if (active) setError((err as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    const onFocus = () => { refreshLookups().catch(() => {}); };
    window.addEventListener("focus", onFocus);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel("nestara_sync");
      bc.onmessage = () => { refreshLookups().catch(() => {}); };
    }

    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      bc?.close();
    };
  }, [refreshLookups, userId]);

  // Property mutations ─────────────────────────────────────────────

  const createProperty = useCallback(async (data: NewProperty) => {
    const res = await api<{ property: Property }>("POST", "/api/properties", data);
    await refreshLookups();
    return res.property;
  }, [refreshLookups]);

  const updateProperty = useCallback(async (id: number, patch: Partial<NewProperty>) => {
    const res = await api<{ property: Property }>("PUT", `/api/properties/${id}`, patch);
    await refreshLookups();
    return res.property;
  }, [refreshLookups]);

  const deleteProperty = useCallback(async (id: number) => {
    await api("DELETE", `/api/properties/${id}`);
    await refreshLookups();
  }, [refreshLookups]);

  // Unit mutations ─────────────────────────────────────────────────

  const listUnits = useCallback(async (propertyId?: number): Promise<Unit[]> => {
    const path = propertyId ? `/api/units?property_id=${propertyId}` : "/api/units";
    const data = await api<{ units: Unit[] }>("GET", path);
    return data.units;
  }, []);

  const createUnit = useCallback(async (data: NewUnit) => {
    const res = await api<{ unit: Unit }>("POST", "/api/units", data);
    await refreshLookups();
    return res.unit;
  }, [refreshLookups]);

  const updateUnit = useCallback(async (id: number, patch: Partial<NewUnit>) => {
    const res = await api<{ unit: Unit }>("PUT", `/api/units/${id}`, patch);
    await refreshLookups();
    return res.unit;
  }, [refreshLookups]);

  const deleteUnit = useCallback(async (id: number) => {
    await api("DELETE", `/api/units/${id}`);
    await refreshLookups();
  }, [refreshLookups]);

  // Tenant mutations ───────────────────────────────────────────────

  const listTenants = useCallback(async (q?: string): Promise<Tenant[]> => {
    const path = q ? `/api/tenants?q=${encodeURIComponent(q)}` : "/api/tenants";
    const data = await api<{ tenants: Tenant[] }>("GET", path);
    return data.tenants;
  }, []);

  const createTenant = useCallback(async (data: NewTenant) => {
    const res = await api<{ tenant: Tenant }>("POST", "/api/tenants", data);
    return res.tenant;
  }, []);

  const updateTenant = useCallback(async (id: number, patch: Partial<NewTenant>) => {
    const res = await api<{ tenant: Tenant }>("PUT", `/api/tenants/${id}`, patch);
    return res.tenant;
  }, []);

  const deleteTenant = useCallback(async (id: number) => {
    await api("DELETE", `/api/tenants/${id}`);
  }, []);

  // Lease mutations ────────────────────────────────────────────────

  const listLeases = useCallback(async (params?: { tenant_id?: number; unit_id?: number; status?: string }): Promise<Lease[]> => {
    const qs = new URLSearchParams();
    if (params?.tenant_id) qs.set("tenant_id", String(params.tenant_id));
    if (params?.unit_id) qs.set("unit_id", String(params.unit_id));
    if (params?.status) qs.set("status", params.status);
    const path = qs.toString() ? `/api/leases?${qs.toString()}` : "/api/leases";
    const data = await api<{ leases: Lease[] }>("GET", path);
    return data.leases;
  }, []);

  const createLease = useCallback(async (data: NewLease) => {
    const res = await api<{ lease: Lease }>("POST", "/api/leases", data);
    await refreshLookups();
    return res.lease;
  }, [refreshLookups]);

  const updateLease = useCallback(async (id: number, patch: Partial<NewLease>) => {
    const res = await api<{ lease: Lease }>("PUT", `/api/leases/${id}`, patch);
    await refreshLookups();
    return res.lease;
  }, [refreshLookups]);

  const deleteLease = useCallback(async (id: number) => {
    await api("DELETE", `/api/leases/${id}`);
    await refreshLookups();
  }, [refreshLookups]);

  // Rent / payments ────────────────────────────────────────────────

  const listCharges = useCallback(async (period?: string): Promise<RentCharge[]> => {
    const path = period ? `/api/rent-charges?period=${encodeURIComponent(period)}` : "/api/rent-charges";
    const data = await api<{ charges: RentCharge[] }>("GET", path);
    return data.charges;
  }, []);

  const generateCharges = useCallback(async (period: string) => {
    const data = await api<{ created: number; period: string }>("POST", "/api/rent-charges/generate", { period });
    return data;
  }, []);

  const recordPayment = useCallback(async (input: {
    charge_id: number;
    amount: number;
    method?: string;
    reference?: string | null;
    notes?: string | null;
    paid_at?: string;
  }) => {
    const res = await api<{ charge: RentCharge }>("POST", "/api/payments", input);
    return res.charge;
  }, []);

  // Vendor mutations ───────────────────────────────────────────────

  const createVendor = useCallback(async (data: NewVendor) => {
    const res = await api<{ vendor: Vendor }>("POST", "/api/vendors", data);
    await refreshLookups();
    return res.vendor;
  }, [refreshLookups]);

  const updateVendor = useCallback(async (id: number, patch: Partial<NewVendor>) => {
    const res = await api<{ vendor: Vendor }>("PUT", `/api/vendors/${id}`, patch);
    await refreshLookups();
    return res.vendor;
  }, [refreshLookups]);

  const deleteVendor = useCallback(async (id: number) => {
    await api("DELETE", `/api/vendors/${id}`);
    await refreshLookups();
  }, [refreshLookups]);

  // Work order mutations ───────────────────────────────────────────

  const listWorkOrders = useCallback(async (params?: { status?: string; property_id?: number }): Promise<WorkOrder[]> => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.property_id) qs.set("property_id", String(params.property_id));
    const path = qs.toString() ? `/api/work-orders?${qs.toString()}` : "/api/work-orders";
    const data = await api<{ work_orders: WorkOrder[] }>("GET", path);
    return data.work_orders;
  }, []);

  const createWorkOrder = useCallback(async (data: NewWorkOrder) => {
    const res = await api<{ work_order: WorkOrder }>("POST", "/api/work-orders", data);
    return res.work_order;
  }, []);

  const updateWorkOrder = useCallback(async (id: number, patch: Partial<NewWorkOrder>) => {
    const res = await api<{ work_order: WorkOrder }>("PUT", `/api/work-orders/${id}`, patch);
    return res.work_order;
  }, []);

  const deleteWorkOrder = useCallback(async (id: number) => {
    await api("DELETE", `/api/work-orders/${id}`);
  }, []);

  // Application mutations ──────────────────────────────────────────

  const listApplications = useCallback(async (): Promise<Application[]> => {
    const data = await api<{ applications: Application[] }>("GET", "/api/applications");
    return data.applications;
  }, []);

  const updateApplication = useCallback(async (id: number, patch: Partial<NewApplication>) => {
    const res = await api<{ application: Application }>("PUT", `/api/applications/${id}`, patch);
    return res.application;
  }, []);

  const deleteApplication = useCallback(async (id: number) => {
    await api("DELETE", `/api/applications/${id}`);
  }, []);

  // Document Authenticator & Distributed Ledger ────────────────────

  const listDocuments = useCallback(async (params?: { status?: string; type?: string; tenant_id?: number }): Promise<DocumentRecord[]> => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.type) qs.set("type", params.type);
    if (params?.tenant_id) qs.set("tenant_id", String(params.tenant_id));
    const path = qs.toString() ? `/api/documents?${qs.toString()}` : "/api/documents";
    const data = await api<{ documents: DocumentRecord[] }>("GET", path);
    return data.documents;
  }, []);

  const getDocument = useCallback(async (id: number | string): Promise<DocumentRecord> => {
    const data = await api<{ document: DocumentRecord }>("GET", `/api/documents/${id}`);
    return data.document;
  }, []);

  const verifyDocument = useCallback(async (payload: {
    document_type: string;
    file_name: string;
    file_size?: number;
    mime_type?: string;
    file_data?: string | null;
    extracted_fields?: Record<string, unknown> | null;
    metadata_text?: string | null;
    tenant_id?: number | null;
  }) => {
    const data = await api<{ document_id: number; report: any }>("POST", "/api/documents/verify", payload);
    return data;
  }, []);

  const deleteDocument = useCallback(async (id: number) => {
    await api("DELETE", `/api/documents/${id}`);
  }, []);

  const getLedgerBlocks = useCallback(async (): Promise<LedgerBlockRecord[]> => {
    const data = await api<{ blocks: LedgerBlockRecord[] }>("GET", "/api/ledger/blocks");
    return data.blocks;
  }, []);

  const verifyLedgerChain = useCallback(async () => {
    const data = await api<{ valid: boolean; total_blocks: number; broken_at?: number; error?: string }>("GET", "/api/ledger/verify-chain");
    return data;
  }, []);

  const batchVerifyDocuments = useCallback(async () => {
    const data = await api<{ ok: boolean; verified_count: number }>("POST", "/api/documents/verify-batch", {});
    return data;
  }, []);


  return {
    // data
    properties, vendors, settings,
    loading, error, setError,
    // refresh
    refreshLookups,
    // settings
    updateSettings,
    // properties / units
    createProperty, updateProperty, deleteProperty,
    listUnits, createUnit, updateUnit, deleteUnit,
    // tenants
    listTenants, createTenant, updateTenant, deleteTenant,
    // leases
    listLeases, createLease, updateLease, deleteLease,
    // rent
    listCharges, generateCharges, recordPayment,
    // vendors
    createVendor, updateVendor, deleteVendor,
    // work orders
    listWorkOrders, createWorkOrder, updateWorkOrder, deleteWorkOrder,
    // applications
    listApplications, updateApplication, deleteApplication,
    // documents & distributed ledger
    listDocuments, getDocument, verifyDocument, deleteDocument, getLedgerBlocks, verifyLedgerChain, batchVerifyDocuments,
  };
}

export type AppStateValue = ReturnType<typeof useAppState>;
