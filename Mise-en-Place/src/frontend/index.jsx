import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Button, Heading, Inline, Link, Lozenge, SectionMessage, Spinner, Stack, Text, Textfield, User, useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { describeChange, formatTime } from '../decisions/format.js';

const CHECK_LOOK = { PASS: 'success', FLAGGED: 'removed', 'NEEDS REVIEW': 'moved' };
const DECISION_LOOK = { APPROVED: 'success', REJECTED: 'removed' };

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;
  const [form, setForm] = useState({ dish: '', oldIngredient: '', newIngredient: '' });
  const [check, setCheck] = useState(null);
  const [record, setRecord] = useState(null);
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try { await fn(); } catch (e) { setError(e.message || 'Something went wrong'); }
    setBusy(false);
  };

  useEffect(() => {
    if (issueKey) run(async () => {
      const r = await invoke('getDecision', { issueKey });
      if (!r.ok) throw new Error(r.error);
      setRecord(r);
      const req = await invoke('getRequest', { issueKey });
      setRequest(req);
      if (req.ok) {
        const filled = { dish: req.values.dish || '', oldIngredient: req.values.oldIngredient, newIngredient: req.values.newIngredient };
        setForm(filled);
        setCheck(await invoke('runCheck', filled));
      }
    });
  }, [issueKey]);

  const runCheck = () => run(async () => setCheck(await invoke('runCheck', form)));
  const decide = (decision) => run(async () => {
    const r = await invoke('saveDecision', { issueKey, decision, ...form });
    if (!r.ok) throw new Error(r.error);
    setRecord(r);
  });

  const field = (name, label) => (
    <Stack space="space.050">
      <Text>{label}</Text>
      <Textfield name={name} value={form[name]} onChange={(e) => { setCheck(null); setForm({ ...form, [name]: e.target.value }); }} />
    </Stack>
  );
  const ready = form.oldIngredient.trim() && form.newIngredient.trim();
  const current = record?.ok ? record.current : null;
  const history = record?.ok ? record.history : [];

  return (
    <Stack space="space.200">
      <Heading size="small">Proposed change</Heading>
      {request?.ok && (
        <Text>{`Request from the form${request.values.outlet ? ` | Outlet: ${request.values.outlet}` : ''}${request.values.reason ? ` | Reason: ${request.values.reason}` : ''}`}</Text>
      )}
      {request && !request.ok && <Text>No Menu Change fields were found on this issue. Enter the ingredients by hand.</Text>}
      {field('dish', 'Dish')}
      {field('oldIngredient', 'Current ingredient')}
      {field('newIngredient', 'Proposed ingredient')}
      <Inline space="space.100" alignBlock="center">
        <Button appearance="primary" isDisabled={busy || !ready} onClick={runCheck}>Check allergens</Button>
        {busy && <Spinner size="small" />}
      </Inline>
      {error && <SectionMessage appearance="error" title="Error"><Text>{error}</Text></SectionMessage>}

      <Heading size="small">Allergen check</Heading>
      {!check && <Text>Not checked yet. Enter the ingredients and choose Check allergens.</Text>}
      {check && (
        <Stack space="space.100">
          <Inline space="space.100"><Lozenge appearance={CHECK_LOOK[check.status] || 'default'} isBold>{check.status}</Lozenge></Inline>
          <Text>{check.message}</Text>
          {(check.notes || []).map((n) => <Text key={n}>{n}</Text>)}
          {(check.sources || []).map((s) => <Link key={s.url} href={s.url}>{`Source: ${s.title}`}</Link>)}
          {check.disclaimer && <Text>{check.disclaimer}</Text>}
        </Stack>
      )}

      <Heading size="small">Decision</Heading>
      <Inline space="space.100" alignBlock="center">
        <Lozenge appearance={current ? DECISION_LOOK[current.decision] : 'default'} isBold>{current ? current.decision : 'NO DECISION YET'}</Lozenge>
        {current && <User accountId={current.accountId} />}
      </Inline>
      {current && describeChange(current.check) && <Text>{`Decided for: ${describeChange(current.check)}`}</Text>}
      <Inline space="space.100">
        <Button appearance="primary" isDisabled={busy || !check || !issueKey} onClick={() => decide('APPROVED')}>Approve</Button>
        <Button appearance="danger" isDisabled={busy || !check || !issueKey} onClick={() => decide('REJECTED')}>Reject</Button>
      </Inline>
      {!check && <Text>Run the allergen check before deciding.</Text>}

      <Heading size="small">History</Heading>
      {history.length === 0 && <Text>No decisions recorded.</Text>}
      {[...history].reverse().map((h) => (
        <Box key={h.at}>
          <Inline space="space.100" alignBlock="center">
            <Lozenge appearance={DECISION_LOOK[h.decision]}>{h.decision}</Lozenge>
            <User accountId={h.accountId} />
            <Text>{formatTime(h.at)}</Text>
          </Inline>
          {describeChange(h.check) && <Text>{describeChange(h.check)}</Text>}
        </Box>
      ))}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
