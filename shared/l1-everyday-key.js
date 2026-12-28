// Current postfiat-testnet-1 account responses carry the active signing key at
// the top level and its appointment in root_authority.epochs. Older responses
// carried the appointed key directly on root_authority.
export function appointedEverydayKey(account) {
  const root = account?.root_authority;
  const epoch = Number(root?.epoch ?? account?.key_epoch ?? account?.keyEpoch ?? 0);
  if (!Number.isSafeInteger(epoch) || epoch < 1) return "";
  const hex = value => String(value || "").trim().toLowerCase();
  const named = hex(root?.everyday_public_key_hex || root?.everydayPubkeyHex ||
    account?.everyday_public_key_hex || account?.everydayPubkeyHex);
  if (root?.epochs === undefined) return named;
  if (!Array.isArray(root.epochs)) return "";
  const matches = root.epochs.filter(row => Number(row?.epoch) === epoch);
  const current = matches[0];
  if (matches.length !== 1 || current.superseded_at_height !== null ||
      current.everyday_scheme !== "ML-DSA-87" || root.everyday_scheme !== "ML-DSA-87") return "";
  const key = hex(current.public_key_hex);
  if (!key || key !== hex(account.public_key_hex) || (named && named !== key)) return "";
  return key;
}

// The first block in which the chain accepts this key epoch, or null when the account answer does not say.
export function everydayKeyActiveFrom(account, keyEpoch) {
  const epochs = account?.root_authority?.epochs;
  const row = Array.isArray(epochs) ? epochs.find(item => Number(item?.epoch) === Number(keyEpoch)) : null;
  return Number.isSafeInteger(row?.active_from_height) ? row.active_from_height : null;
}
