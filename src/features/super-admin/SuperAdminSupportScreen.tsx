import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { MetricCard } from '@/components/cards/MetricCard';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { superAdminService } from '@/services/superAdminService';
import { useSessionStore } from '@/store/sessionStore';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { SupportTicketRecord, SupportTicketStatus } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

type TicketFilter = 'ALL' | SupportTicketStatus;

const STATUS_FILTERS: { id: TicketFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'OPEN', label: 'Open' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'ESCALATED', label: 'Escalated' },
  { id: 'RESOLVED', label: 'Resolved' },
  { id: 'CLOSED', label: 'Closed' },
];

function getStatusTone(status: string): 'primary' | 'accent' | 'error' | 'soft' {
  if (status === 'OPEN' || status === 'ESCALATED') return 'error';
  if (status === 'IN_PROGRESS') return 'accent';
  if (status === 'RESOLVED') return 'primary';
  return 'soft';
}

function getPriorityTone(priority: string): 'error' | 'accent' | 'soft' | 'neutral' {
  if (priority === 'CRITICAL' || priority === 'HIGH') return 'error';
  if (priority === 'MEDIUM') return 'accent';
  return 'neutral';
}

function formatDateTimeLabel(value?: string): string {
  if (!value) return 'Just now';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Just now';
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SuperAdminSupportScreen() {
  const router = useRouter();
  const sessionToken = useSessionStore((state) => state.session?.token);
  const storeTickets = useSuperAdminStore((state) => state.supportTickets);
  const hydrateAdminOverview = useSuperAdminStore(
    (state) => state.hydrateAdminOverview
  );

  const [tickets, setTickets] = useState<SupportTicketRecord[]>(storeTickets);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<TicketFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [resolutionNoteInput, setResolutionNoteInput] = useState('');
  const [isMutating, setIsMutating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoadError(null);
    setIsLoading(true);
    try {
      const fetched = await superAdminService.fetchSupportTickets(sessionToken);
      setTickets(fetched);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Unable to load support tickets.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [sessionToken]);

  useFocusEffect(
    useCallback(() => {
      void loadTickets();
    }, [loadTickets])
  );

  const activeList = tickets.length > 0 || !isLoading ? tickets : storeTickets;

  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let escalated = 0;
    let resolved = 0;
    for (const ticket of activeList) {
      if (ticket.status === 'OPEN') open += 1;
      else if (ticket.status === 'IN_PROGRESS') inProgress += 1;
      else if (ticket.status === 'ESCALATED') escalated += 1;
      else if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') resolved += 1;
    }
    return { open, inProgress, escalated, resolved };
  }, [activeList]);

  const filteredTickets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return activeList.filter((ticket) => {
      if (statusFilter !== 'ALL' && ticket.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        ticket.ticketCode.toLowerCase().includes(query) ||
        ticket.subject.toLowerCase().includes(query) ||
        (ticket.description ?? '').toLowerCase().includes(query) ||
        (ticket.customerName ?? '').toLowerCase().includes(query) ||
        (ticket.customerPhone ?? '').toLowerCase().includes(query) ||
        (ticket.orderNumber ?? '').toLowerCase().includes(query)
      );
    });
  }, [activeList, searchQuery, statusFilter]);

  const selectedTicket = useMemo(
    () => activeList.find((t) => t._id === selectedTicketId) ?? null,
    [activeList, selectedTicketId]
  );

  const openTicketSheet = (ticket: SupportTicketRecord) => {
    setSelectedTicketId(ticket._id);
    setReplyText('');
    setResolutionNoteInput(ticket.resolutionNote ?? '');
    setActionError(null);
  };

  const handleSendReply = async () => {
    if (!selectedTicket || isMutating) return;
    const message = replyText.trim();
    if (message.length < 2) {
      setActionError('Enter a reply of at least 2 characters.');
      return;
    }

    setActionError(null);
    setIsMutating(true);
    try {
      await superAdminService.replySupportTicket(
        selectedTicket._id,
        message,
        sessionToken
      );
      setReplyText('');
      await Promise.all([loadTickets(), hydrateAdminOverview(sessionToken)]);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Failed to send support reply.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateStatus = async (nextStatus: SupportTicketStatus) => {
    if (!selectedTicket || isMutating) return;
    setActionError(null);
    setIsMutating(true);
    try {
      await superAdminService.updateSupportTicketStatus(
        selectedTicket._id,
        nextStatus,
        resolutionNoteInput.trim() || undefined,
        sessionToken
      );
      await Promise.all([loadTickets(), hydrateAdminOverview(sessionToken)]);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Unable to update ticket status.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const unresolvedTotal = counts.open + counts.inProgress + counts.escalated;

  const { refreshing, onRefresh } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Support & Complaints"
        subtitle={`${unresolvedTotal} active • ${activeList.length} total ${activeList.length === 1 ? 'ticket' : 'tickets'}`}
        onBack={() => router.back()}
        rightSlot={
          <StatusBadge
            label={`${unresolvedTotal} Active`}
            tone={unresolvedTotal > 0 ? 'error' : 'primary'}
            pill
          />
        }
      />

      <View style={styles.controlsBar}>
        <SearchField
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search ticket ID, subject, customer, or order #..."
        />
        <FilterChipRow
          options={STATUS_FILTERS}
          selectedId={statusFilter}
          onSelect={(value) => setStatusFilter(value as TicketFilter)}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.kpiRow}>
          <MetricCard
            label="OPEN"
            value={String(counts.open)}
            valueColor={palette.error}
          />
          <MetricCard
            label="IN PROGRESS"
            value={String(counts.inProgress)}
            valueColor={palette.accent}
          />
          <MetricCard
            label="ESCALATED"
            value={String(counts.escalated)}
            valueColor={palette.error}
          />
          <MetricCard
            label="RESOLVED"
            value={String(counts.resolved)}
            valueColor={palette.primary}
          />
        </View>

        {loadError ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorText]}>{loadError}</Text>
          </View>
        ) : null}

        {isLoading && activeList.length === 0 ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={palette.primary} />
            <Text style={[typography.bodySm, styles.subtitle]}>
              Loading support &amp; complaint tickets...
            </Text>
          </View>
        ) : filteredTickets.length === 0 ? (
          <EmptyState
            icon="support_agent"
            title="No complaints match filter"
            description="No support tickets match the selected status or search query."
            actionLabel={statusFilter !== 'ALL' ? 'Show All Tickets' : 'Refresh'}
            onActionPress={() => {
              if (statusFilter !== 'ALL') {
                setStatusFilter('ALL');
                setSearchQuery('');
              } else {
                void loadTickets();
              }
            }}
          />
        ) : (
          filteredTickets.map((ticket) => (
            <Pressable
              key={ticket._id}
              onPress={() => openTicketSheet(ticket)}
              style={styles.ticketCard}
            >
              <View style={styles.ticketHeaderRow}>
                <View style={styles.ticketCodeGroup}>
                  <Text style={[typography.monoMd, styles.primaryText]}>
                    {ticket.ticketCode}
                  </Text>
                  <StatusBadge
                    label={ticket.priority}
                    tone={getPriorityTone(ticket.priority)}
                  />
                </View>
                <StatusBadge
                  label={ticket.status.replace(/_/g, ' ')}
                  tone={getStatusTone(ticket.status)}
                  pill
                />
              </View>

              <Text style={[typography.titleMd, styles.title]} numberOfLines={2}>
                {ticket.subject}
              </Text>

              {ticket.description ? (
                <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={2}>
                  {ticket.description}
                </Text>
              ) : null}

              <View style={styles.ticketMetaRow}>
                <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                  {ticket.customerName ?? 'Customer'}
                  {ticket.orderNumber ? ` • ${ticket.orderNumber}` : ''}
                </Text>
                <Text style={[typography.labelSm, styles.primaryText]}>
                  {`${ticket.replies?.length ?? 0} replies • Manage →`}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </RefreshableScrollView>

      <BottomSheetModal
        visible={Boolean(selectedTicket)}
        title={`Ticket ${selectedTicket?.ticketCode ?? ''}`}
        subtitle={selectedTicket?.subject}
        onClose={() => {
          setSelectedTicketId(null);
          setActionError(null);
        }}
      >
        {selectedTicket ? (
          <View style={styles.modalBody}>
            {actionError ? (
              <View style={styles.errorBanner}>
                <Text style={[typography.bodySm, styles.errorText]}>{actionError}</Text>
              </View>
            ) : null}

            <SheetDetailCard
              rows={[
                {
                  label: 'Status',
                  value: selectedTicket.status.replace(/_/g, ' '),
                  tone:
                    selectedTicket.status === 'RESOLVED' ? 'primary' : 'default',
                },
                { label: 'Priority', value: selectedTicket.priority },
                {
                  label: 'Customer',
                  value: selectedTicket.customerPhone
                    ? `${selectedTicket.customerName ?? 'Customer'} • ${selectedTicket.customerPhone}`
                    : selectedTicket.customerName ?? 'Customer',
                },
                ...(selectedTicket.orderNumber
                  ? [{ label: 'Linked Order', value: selectedTicket.orderNumber, tabular: true }]
                  : []),
                {
                  label: 'Created At',
                  value: formatDateTimeLabel(selectedTicket.createdAt),
                  tabular: true,
                },
              ]}
            />

            {selectedTicket.description ? (
              <View style={styles.descriptionCard}>
                <Text style={[typography.labelSm, styles.sectionLabel]}>
                  COMPLAINT DETAILS
                </Text>
                <Text style={[typography.bodySm, styles.title]}>
                  {selectedTicket.description}
                </Text>
              </View>
            ) : null}

            <View style={styles.threadSection}>
              <Text style={[typography.labelSm, styles.sectionLabel]}>
                {`CONVERSATION (${selectedTicket.replies?.length ?? 0})`}
              </Text>
              {selectedTicket.replies && selectedTicket.replies.length > 0 ? (
                selectedTicket.replies.map((reply) => (
                  <View key={reply._id} style={styles.replyBubble}>
                    <View style={styles.replyHeader}>
                      <Text style={[typography.labelSm, styles.primaryText]}>
                        {`${reply.authorName} (${reply.authorRole.replace(/_/g, ' ')})`}
                      </Text>
                      <Text style={[typography.bodySm, styles.subtitle]}>
                        {formatDateTimeLabel(reply.createdAt)}
                      </Text>
                    </View>
                    <Text style={[typography.bodySm, styles.title]}>
                      {reply.message}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={[typography.bodySm, styles.subtitle]}>
                  No replies recorded yet.
                </Text>
              )}

              <View style={styles.replyComposer}>
                <TextInput
                  value={replyText}
                  onChangeText={setReplyText}
                  placeholder="Write a support response to customer..."
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={styles.textInput}
                  multiline
                />
                <ActionButton
                  label="Send Reply"
                  variant="secondary"
                  compact
                  loading={isMutating}
                  onPress={() => {
                    void handleSendReply();
                  }}
                />
              </View>
            </View>

            <View style={styles.resolutionSection}>
              <Text style={[typography.labelSm, styles.sectionLabel]}>
                RESOLUTION NOTE &amp; STAGE ACTIONS
              </Text>
              <TextInput
                value={resolutionNoteInput}
                onChangeText={setResolutionNoteInput}
                placeholder="Optional resolution summary or internal escalation note..."
                placeholderTextColor={palette.onSurfaceVariant}
                style={styles.textInput}
                multiline
              />
              <View style={styles.stageActionsGrid}>
                <ActionButton
                  label="In Progress"
                  variant="neutral"
                  compact
                  disabled={selectedTicket.status === 'IN_PROGRESS' || isMutating}
                  onPress={() => {
                    void handleUpdateStatus('IN_PROGRESS');
                  }}
                  style={styles.actionGridBtn}
                />
                <ActionButton
                  label="Escalate"
                  variant="destructive"
                  compact
                  disabled={selectedTicket.status === 'ESCALATED' || isMutating}
                  onPress={() => {
                    void handleUpdateStatus('ESCALATED');
                  }}
                  style={styles.actionGridBtn}
                />
              </View>
              <View style={styles.stageActionsGrid}>
                <ActionButton
                  label="Mark Resolved"
                  variant="primary"
                  compact
                  disabled={selectedTicket.status === 'RESOLVED' || isMutating}
                  onPress={() => {
                    void handleUpdateStatus('RESOLVED');
                  }}
                  style={styles.actionGridBtn}
                />
                <ActionButton
                  label="Close Ticket"
                  variant="neutral"
                  compact
                  disabled={selectedTicket.status === 'CLOSED' || isMutating}
                  onPress={() => {
                    void handleUpdateStatus('CLOSED');
                  }}
                  style={styles.actionGridBtn}
                />
              </View>
            </View>
          </View>
        ) : null}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  controlsBar: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    paddingTop: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
  },
  loadingCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    alignItems: 'center',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  ticketCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterXs,
    ...cardElevation,
  },
  ticketHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  ticketCodeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  ticketMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    marginTop: 2,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorText: {
    color: palette.error,
  },
  modalBody: {
    gap: spacing.gutterMd,
  },
  descriptionCard: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    gap: spacing.gutterXs,
  },
  sectionLabel: {
    color: palette.onSurfaceVariant,
    letterSpacing: 0.6,
  },
  threadSection: {
    gap: spacing.gutterSm,
  },
  replyBubble: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    gap: 2,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  replyComposer: {
    gap: spacing.gutterXs,
  },
  resolutionSection: {
    gap: spacing.gutterSm,
  },
  textInput: {
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceContainerLow,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    minHeight: 68,
    textAlignVertical: 'top',
    color: palette.onSurface,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },
  stageActionsGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  actionGridBtn: {
    flex: 1,
  },
});
