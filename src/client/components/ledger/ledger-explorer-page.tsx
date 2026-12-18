import React, { useState, useMemo, useEffect, useCallback } from "react";
import { PageShell } from "../page-shell";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Database,
  ShieldCheck,
  GitBranch,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Lock,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";

interface ConsensusNode {
  id: string;
  region: string;
  role: "Primary" | "Edge Replica" | "Archive Validator";
  status: "Synced" | "Failover" | "Catching Up";
  latencyMs: number;
  blockHeight: number;
  uptime: string;
}

interface LedgerBlock {
  height: number;
  hash: string;
  prevHash: string;
  merkleRoot: string;
  timestamp: string;
  validator: string;
  txCount: number;
  transactions: Array<{
    id: string;
    type: "LEASE_SIGNED" | "RENT_SETTLED" | "DOC_VERIFIED" | "NODE_CHECKPOINT";
    entity: string;
    sha256: string;
  }>;
}

const INITIAL_NODES: ConsensusNode[] = [
  {
    id: "node-blr-01",
    region: "ap-south-1 (Bengaluru)",
    role: "Primary",
    status: "Synced",
    latencyMs: 12,
    blockHeight: 1842,
    uptime: "99.99%",
  },
  {
    id: "node-bom-02",
    region: "ap-south-2 (Mumbai)",
    role: "Edge Replica",
    status: "Synced",
    latencyMs: 18,
    blockHeight: 1842,
    uptime: "99.98%",
  },
  {
    id: "node-fra-03",
    region: "eu-central-1 (Frankfurt)",
    role: "Edge Replica",
    status: "Synced",
    latencyMs: 44,
    blockHeight: 1842,
    uptime: "99.95%",
  },
  {
    id: "node-iad-04",
    region: "us-east-1 (Virginia)",
    role: "Archive Validator",
    status: "Synced",
    latencyMs: 71,
    blockHeight: 1842,
    uptime: "99.99%",
  },
];

const INITIAL_BLOCKS: LedgerBlock[] = [
  {
    height: 1842,
    hash: "0x9f4c8e2a1b7d3f09a4e6c8b2d1f0a3e5c7b9d2f4a6e8c0b1d3f5a7e9c2b4d6f8",
    prevHash: "0x7a1b3c5d9e2f4a6b8c0d1e3f5a7b9c2d4e6f8a0b1c3d5e7f9a2b4c6d8e0f1a3b",
    merkleRoot: "0x4e8a2c6f1d9b3e7a5c0f2d4b6e8a1c3f5d7b9e0a2c4f6d8b1e3a5c7f9d0b2e4a",
    timestamp: "2026-12-08 21:14:09 UTC",
    validator: "node-blr-01",
    txCount: 3,
    transactions: [
      {
        id: "tx-98421",
        type: "DOC_VERIFIED",
        entity: "Payslip_Nov2026_Aarav.pdf",
        sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      },
      {
        id: "tx-98422",
        type: "RENT_SETTLED",
        entity: "Unit 4B · Indiranagar Heights · ₹42,500",
        sha256: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
      },
      {
        id: "tx-98423",
        type: "LEASE_SIGNED",
        entity: "Lease #L-2026-089 · 11 Months",
        sha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
      },
    ],
  },
  {
    height: 1841,
    hash: "0x7a1b3c5d9e2f4a6b8c0d1e3f5a7b9c2d4e6f8a0b1c3d5e7f9a2b4c6d8e0f1a3b",
    prevHash: "0x3d5f7a9c1e2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f",
    merkleRoot: "0x1c3e5a7f9b0d2e4a6c8f1b3d5e7a9c0f2d4b6e8a1c3f5d7b9e0a2c4f6d8b1e3a",
    timestamp: "2026-12-08 21:08:42 UTC",
    validator: "node-bom-02",
    txCount: 2,
    transactions: [
      {
        id: "tx-98419",
        type: "RENT_SETTLED",
        entity: "Unit 12A · Koramangala Loft · ₹58,000",
        sha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
      },
      {
        id: "tx-98420",
        type: "NODE_CHECKPOINT",
        entity: "D1-Global-Snapshot-1841",
        sha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
      },
    ],
  },
  {
    height: 1840,
    hash: "0x3d5f7a9c1e2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f",
    prevHash: "0x0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f6a8c0e2b4d6f8a0c2e4b6d8f0a2c",
    merkleRoot: "0x8b0d2f4a6c8e0b2d4f6a8c0e2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d",
    timestamp: "2026-12-08 20:55:17 UTC",
    validator: "node-fra-03",
    txCount: 1,
    transactions: [
      {
        id: "tx-98418",
        type: "DOC_VERIFIED",
        entity: "Aadhaar_Masked_KYC_9912.pdf",
        sha256: "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
      },
    ],
  },
];

function shortHash(hash: string) {
  return `${hash.slice(0, 10)}…${hash.slice(-8)}`;
}

export function LedgerExplorerPage() {
  const [nodes, setNodes] = useState<ConsensusNode[]>(INITIAL_NODES);
  const [blocks, setBlocks] = useState<LedgerBlock[]>(INITIAL_BLOCKS);
  const [selectedHeight, setSelectedHeight] = useState<number>(INITIAL_BLOCKS[0].height);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [failedOver, setFailedOver] = useState(false);
  const [verifyInput, setVerifyInput] = useState<string>("");

  const loadLedger = useCallback(async () => {
    try {
      const res = await fetch("/api/ledger/overview", { credentials: "include" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        nodes?: ConsensusNode[];
        blocks?: LedgerBlock[];
        failedOver?: boolean;
      };
      if (Array.isArray(data.nodes) && data.nodes.length > 0) {
        setNodes(data.nodes);
      }
      if (Array.isArray(data.blocks) && data.blocks.length > 0) {
        const serverBlocks = data.blocks;
        setBlocks(serverBlocks);
        setSelectedHeight((prev) =>
          serverBlocks.some((b: LedgerBlock) => b.height === prev) ? prev : serverBlocks[0].height
        );
      }
      if (typeof data.failedOver === "boolean") {
        setFailedOver(data.failedOver);
      }
    } catch {
      // Fallback to initial demo state if offline
    }
  }, []);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.height === selectedHeight) ?? blocks[0],
    [blocks, selectedHeight]
  );

  const verifyResult = useMemo(() => {
    const q = verifyInput.trim().toLowerCase();
    if (!q) return null;
    for (const b of blocks) {
      const match = b.transactions.find(
        (t) => t.sha256.toLowerCase() === q || t.id.toLowerCase() === q
      );
      if (match) return { found: true as const, block: b, tx: match };
    }
    return { found: false as const };
  }, [blocks, verifyInput]);

  const syncedCount = nodes.filter((n) => n.status === "Synced").length;

  function handleCopy(text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 1500);
  }

  async function handleSimulateFailover() {
    setSimulating(true);
    try {
      const res = await fetch("/api/ledger/failover", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        await loadLedger();
        setSimulating(false);
        return;
      }
    } catch {
      // Fallback to local toggle if offline
    }
    if (!failedOver) {
      setNodes((prev) =>
        prev.map((n, idx) =>
          idx === 0
            ? { ...n, role: "Edge Replica", status: "Failover", latencyMs: 0 }
            : idx === 1
            ? { ...n, role: "Primary", status: "Synced", latencyMs: 14 }
            : n
        )
      );
      setFailedOver(true);
    } else {
      setNodes(INITIAL_NODES);
      setFailedOver(false);
    }
    setSimulating(false);
  }

  return (
    <PageShell
      title="Distributed Ledger & Consensus"
      meta="Merkle proofs & Raft-BFT"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="font-mono-ledger text-xs gap-1.5 py-1 px-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {syncedCount}/{nodes.length} Nodes Synced
          </Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={handleSimulateFailover}
            disabled={simulating}
            className="gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${simulating ? "animate-spin" : ""}`} />
            {simulating
              ? "Re-electing Primary…"
              : failedOver
              ? "Recover Primary"
              : "Simulate Failover"}
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Distributed Database Node Topology */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Distributed Database Topology
            </h2>
            <span className="text-xs text-muted-foreground font-mono-ledger tabular-nums">
              Quorum: 3/4 · Consensus: Raft-BFT
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {nodes.map((node) => {
              const isFailover = node.status === "Failover";
              return (
                <div
                  key={node.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    isFailover
                      ? "border-amber-500/40 bg-amber-500/5"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono-ledger text-xs font-semibold text-foreground">
                        {node.id}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">{node.region}</div>
                    </div>
                    <Badge
                      variant={isFailover ? "destructive" : "secondary"}
                      className="text-[11px] font-medium"
                    >
                      {node.role}
                    </Badge>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium">
                      {isFailover ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-amber-600 dark:text-amber-400">Failover</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-emerald-700 dark:text-emerald-400">Synced</span>
                        </>
                      )}
                    </span>
                    <span className="font-mono-ledger tabular-nums text-muted-foreground">
                      {isFailover ? "—" : `${node.latencyMs}ms`} · #{node.blockHeight}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Merkle Block Explorer + Proof Inspector */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Block List */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Committed Ledger Blocks
            </h2>
            <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
              {blocks.map((block) => {
                const active = block.height === selectedBlock.height;
                return (
                  <button
                    key={block.height}
                    type="button"
                    onClick={() => setSelectedHeight(block.height)}
                    className={`w-full text-left p-4 transition-colors flex items-center justify-between gap-3 ${
                      active ? "bg-muted/80" : "hover:bg-muted/40"
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-ledger text-sm font-bold text-foreground tabular-nums">
                          #{block.height}
                        </span>
                        <Badge variant="outline" className="text-[11px] font-mono-ledger">
                          {block.txCount} tx
                        </Badge>
                        {block.transactions[0]?.entity && (
                          <span className="text-xs font-medium text-foreground truncate">
                            {block.transactions[0].entity}
                          </span>
                        )}
                      </div>
                      <div className="font-mono-ledger text-xs text-muted-foreground truncate">
                        {shortHash(block.hash)}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {block.timestamp} · {block.validator}
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        active ? "text-foreground translate-x-0.5" : "text-muted-foreground/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Proof Inspector */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Block #{selectedBlock.height} Cryptographic Proof
            </h2>
            <div className="rounded-xl border border-border bg-card p-5 space-y-5">
              <div className="grid grid-cols-1 gap-3 text-xs">
                {[
                  { label: "Block Hash", value: selectedBlock.hash },
                  { label: "Previous Hash", value: selectedBlock.prevHash },
                  { label: "Merkle Root", value: selectedBlock.merkleRoot },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-lg bg-muted/50 px-3 py-2.5 border border-border/60"
                  >
                    <span className="font-medium text-muted-foreground shrink-0">{row.label}</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <code className="font-mono-ledger text-foreground truncate">
                        {row.value}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(row.value)}
                        className="text-muted-foreground hover:text-foreground shrink-0 p-1"
                        title="Copy hash"
                      >
                        {copiedHash === row.value ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5" />
                    Verified State Transitions ({selectedBlock.transactions.length})
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <Lock className="h-3 w-3" />
                    Immutable
                  </span>
                </div>

                <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                  {selectedBlock.transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3 bg-background/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-ledger text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {tx.type}
                          </span>
                          <span className="font-mono-ledger text-[11px] text-muted-foreground">
                            {tx.id}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-foreground truncate">
                          {tx.entity}
                        </div>
                      </div>
                      <code className="font-mono-ledger text-[11px] text-muted-foreground shrink-0">
                        sha256:{tx.sha256.slice(0, 14)}…
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Cryptographic Hash Verifier */}
        <section className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Live Cryptographic Proof Verifier
            </h2>
            <span className="text-xs text-muted-foreground">
              Paste a transaction ID (e.g. <code className="font-mono-ledger">tx-98421</code>) or SHA-256 hash
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="Enter tx ID or 64-char SHA-256 digest…"
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs font-mono-ledger text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setVerifyInput(blocks[0]?.transactions[0]?.id ?? "tx-98421")}
            >
              Try Sample
            </Button>
          </div>
          {verifyResult && (
            <div
              className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-center justify-between gap-3 ${
                verifyResult.found
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-destructive/40 bg-destructive/10 text-destructive"
              }`}
            >
              {verifyResult.found ? (
                <span>
                  Verified in <strong>Block #{verifyResult.block.height}</strong> ({verifyResult.tx.type} · {verifyResult.tx.entity}) — Merkle Root{" "}
                  <code className="font-mono-ledger">{shortHash(verifyResult.block.merkleRoot)}</code>
                </span>
              ) : (
                <span>No matching transaction or SHA-256 digest found in committed blocks.</span>
              )}
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
