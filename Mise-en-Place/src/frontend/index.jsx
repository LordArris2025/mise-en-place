import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  ButtonGroup,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Stack,
  Strong,
  Text,
  useProductContext,
} from '@forge/react';
import { requestJira } from '@forge/bridge';

const App = () => {
  // Dapatkan konteks isu semasa (contohnya MEP-1)
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;

  const [issueSummary, setIssueSummary] = useState('Memuatkan maklumat isu...');
  const [approvalStatus, setApprovalStatus] = useState('PENDING'); // PENDING | APPROVED | REJECTED
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Ambil tajuk & komen terkini isu untuk semak jika kelulusan telah direkodkan
  useEffect(() => {
    if (!issueKey) return;

    const loadIssueGovernance = async () => {
      try {
        const res = await requestJira(`/rest/api/3/issue/${issueKey}?fields=summary,comment`);
        const data = await res.json();
        setIssueSummary(data?.fields?.summary || issueKey);

        const comments = data?.fields?.comment?.comments || [];
        const rawText = JSON.stringify(comments);
        if (rawText.includes('[MISE-EN-PLACE: APPROVED]')) {
          setApprovalStatus('APPROVED');
        } else if (rawText.includes('[MISE-EN-PLACE: REJECTED]')) {
          setApprovalStatus('REJECTED');
        }
      } catch (err) {
        setFeedback(`Ralat membaca data isu: ${err.message}`);
      }
    };

    loadIssueGovernance();
  }, [issueKey]);

  // Rekodkan keputusan Human-in-the-Loop sebagai komen audit rasmi dalam Jira
  const handleDecision = async (decision) => {
    if (!issueKey) return;
    setSubmitting(true);
    setFeedback('');

    const statusTag = decision === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    const auditNote =
      decision === 'APPROVED'
        ? `[MISE-EN-PLACE: APPROVED] Perubahan menu & SOP pada ${issueKey} telah diluluskan oleh Chef / Pengurus Dapur.`
        : `[MISE-EN-PLACE: REJECTED] Perubahan menu & SOP pada ${issueKey} DITOLAK. Semak semula alergen & pembersihan silang.`;

    try {
      const response = await requestJira(`/rest/api/3/issue/${issueKey}/comment`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          body: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: auditNote }],
              },
            ],
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setApprovalStatus(statusTag);
      setFeedback(`Keputusan ${statusTag} telah direkodkan dalam log audit ${issueKey}.`);
    } catch (err) {
      setFeedback(`Gagal merekod keputusan: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack space="space.150">
      <Inline spread="space-between" alignBlock="center">
        <Heading as="h3">Mise en Place — Kitchen Governance</Heading>
        {approvalStatus === 'APPROVED' && <Lozenge appearance="success">SOP APPROVED</Lozenge>}
        {approvalStatus === 'REJECTED' && <Lozenge appearance="removed">CHANGE REJECTED</Lozenge>}
        {approvalStatus === 'PENDING' && <Lozenge appearance="inprogress">AWAITING SIGN-OFF</Lozenge>}
      </Inline>

      <Text>
        <Strong>Menu Item:</Strong> {issueSummary}
      </Text>

      <Inline space="space.100" alignBlock="center">
        <Text>
          <Strong>Allergen Guard:</Strong>
        </Text>
        <Badge appearance="important">Peanuts → Sesame</Badge>
        <Badge appearance="primary">Cross-Contamination Check</Badge>
      </Inline>

      <SectionMessage
        title="Human-in-the-Loop Sign-Off"
        appearance={
          approvalStatus === 'APPROVED'
            ? 'confirmation'
            : approvalStatus === 'REJECTED'
              ? 'error'
              : 'warning'
        }
      >
        <Text>
          Sahkan kemas kini label alergen menu dan sanitasi peralatan sebelum menukar status ke Done.
        </Text>
      </SectionMessage>

      <ButtonGroup>
        <Button
          appearance="primary"
          isDisabled={submitting || approvalStatus === 'APPROVED'}
          onClick={() => handleDecision('APPROVED')}
        >
          Approve SOP & Allergen Change
        </Button>
        <Button
          appearance="danger"
          isDisabled={submitting || approvalStatus === 'REJECTED'}
          onClick={() => handleDecision('REJECTED')}
        >
          Reject Change
        </Button>
      </ButtonGroup>

      {feedback ? <Text>{feedback}</Text> : null}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
