import { z } from "zod";

// --- Assistant message content blocks ---

const ThinkingContentSchema = z.object({
	type: z.literal("thinking"),
	thinking: z.string(),
	signature: z.string().optional(),
});

const TextContentSchema = z.object({
	type: z.literal("text"),
	text: z.string(),
});

const ToolUseContentSchema = z.object({
	type: z.literal("tool_use"),
	id: z.string(),
	name: z.string(),
	input: z.record(z.string(), z.unknown()),
	caller: z.object({ type: z.string() }).optional(),
});

const AssistantContentBlockSchema = z.discriminatedUnion("type", [
	ThinkingContentSchema,
	TextContentSchema,
	ToolUseContentSchema,
]);

// --- User message content blocks ---

const ToolResultContentSchema = z.object({
	type: z.literal("tool_result"),
	tool_use_id: z.string(),
	content: z.union([z.string(), z.array(z.unknown())]),
	is_error: z.boolean().optional(),
});

// Strict by design: an unknown source type drifts to __error__ so the schema
// keeps growing. base64 carries media_type+data, url carries url.
const ImageBase64SourceSchema = z.object({
	type: z.literal("base64"),
	media_type: z.string(),
	data: z.string(),
});

const ImageUrlSourceSchema = z.object({
	type: z.literal("url"),
	url: z.string(),
});

const ImageSourceSchema = z.discriminatedUnion("type", [
	ImageBase64SourceSchema,
	ImageUrlSourceSchema,
]);

const ImageContentSchema = z.object({
	type: z.literal("image"),
	source: ImageSourceSchema,
});

const UserContentBlockSchema = z.discriminatedUnion("type", [
	ToolResultContentSchema,
	TextContentSchema,
	ImageContentSchema,
]);

// --- Message usage ---

const CacheCreationSchema = z.object({
	ephemeral_5m_input_tokens: z.number().optional(),
	ephemeral_1h_input_tokens: z.number().optional(),
});

const ServerToolUseSchema = z.object({
	web_search_requests: z.number().optional(),
	web_fetch_requests: z.number().optional(),
});

const IterationSchema = z.object({
	input_tokens: z.number(),
	output_tokens: z.number(),
	cache_read_input_tokens: z.number().optional(),
	cache_creation_input_tokens: z.number().optional(),
	cache_creation: CacheCreationSchema.optional(),
	type: z.string().optional(),
});

const MessageUsageSchema = z.object({
	input_tokens: z.number(),
	cache_creation_input_tokens: z.number().optional(),
	cache_read_input_tokens: z.number().optional(),
	output_tokens: z.number(),
	server_tool_use: ServerToolUseSchema.optional(),
	service_tier: z.string().nullable().optional(),
	cache_creation: CacheCreationSchema.optional(),
	inference_geo: z.string().nullable().optional(),
	iterations: z.array(IterationSchema).nullable().optional(),
	speed: z.string().nullable().optional(),
});

// --- Common session entry fields ---

const BaseEntrySchema = z.object({
	uuid: z.string().optional(),
	timestamp: z.string().optional(),
	userType: z.string().optional(),
	entrypoint: z.string().optional(),
	cwd: z.string().optional(),
	sessionId: z.string().optional(),
	version: z.string().optional(),
	gitBranch: z.string().optional(),
});

// --- Entry types ---

const AssistantMessageSchema = z.object({
	model: z.string().optional(),
	id: z.string(),
	type: z.literal("message"),
	role: z.literal("assistant"),
	content: z.array(AssistantContentBlockSchema),
	stop_reason: z.string().nullable().optional(),
	stop_sequence: z.string().nullable().optional(),
	stop_details: z.unknown().optional(),
	usage: MessageUsageSchema.optional(),
});

export const AssistantEntrySchema = BaseEntrySchema.extend({
	type: z.literal("assistant"),
	parentUuid: z.string().nullable(),
	isSidechain: z.boolean(),
	message: AssistantMessageSchema,
});

const UserMessageSchema = z.object({
	role: z.literal("user"),
	content: z.union([z.string(), z.array(UserContentBlockSchema)]),
});

export const UserEntrySchema = BaseEntrySchema.extend({
	type: z.literal("user"),
	parentUuid: z.string().nullable(),
	isSidechain: z.boolean(),
	isMeta: z.boolean().optional(),
	promptId: z.string().optional(),
	message: UserMessageSchema,
	permissionMode: z.string().optional(),
	toolUseResult: z
		.union([
			z.record(z.string(), z.unknown()),
			z.string(),
			z.array(z.unknown()),
		])
		.optional(),
});

// --- Attachment sub-types ---

const HookSuccessAttachmentSchema = z.object({
	type: z.literal("hook_success"),
	hookName: z.string(),
	toolUseID: z.string().optional(),
	hookEvent: z.string(),
	content: z.string(),
	stdout: z.string(),
	stderr: z.string(),
	exitCode: z.number(),
	command: z.string(),
	durationMs: z.number(),
});

const SkillListingAttachmentSchema = z.object({
	type: z.literal("skill_listing"),
	content: z.string(),
});

const AsyncHookResponseAttachmentSchema = z.object({
	type: z.literal("async_hook_response"),
	processId: z.string(),
	hookName: z.string(),
	hookEvent: z.string(),
	response: z.record(z.string(), z.unknown()),
	stdout: z.string(),
	stderr: z.string(),
	exitCode: z.number(),
});

const TaskReminderAttachmentSchema = z.object({
	type: z.literal("task_reminder"),
	content: z.array(z.unknown()),
	itemCount: z.number(),
});

const CommandPermissionsAttachmentSchema = z.object({
	type: z.literal("command_permissions"),
	allowedTools: z.array(z.string()).optional(),
	model: z.unknown().optional(),
});

const QueuedCommandAttachmentSchema = z.object({
	type: z.literal("queued_command"),
	prompt: z.union([z.string(), z.array(UserContentBlockSchema)]),
	commandMode: z.string().optional(),
});

const AutoModeAttachmentSchema = z.object({
	type: z.literal("auto_mode"),
	reminderType: z.string().optional(),
});

const EditedTextFileAttachmentSchema = z.object({
	type: z.literal("edited_text_file"),
	filename: z.string(),
	snippet: z.string(),
});

const DeferredToolsDeltaAttachmentSchema = z.object({
	type: z.literal("deferred_tools_delta"),
	addedNames: z.array(z.string()),
	addedLines: z.array(z.string()).optional(),
	removedNames: z.array(z.string()),
});

const FileContentSchema = z
	.object({
		type: z.string(),
		file: z
			.object({
				filePath: z.string(),
				content: z.string(),
				numLines: z.number().optional(),
				startLine: z.number().optional(),
				totalLines: z.number().optional(),
			})
			.optional(),
		error: z.string().optional(),
	})
	.passthrough();

const FileAttachmentSchema = z.object({
	type: z.literal("file"),
	filename: z.string(),
	content: FileContentSchema,
	displayPath: z.string().optional(),
});

const AlreadyReadFileAttachmentSchema = z.object({
	type: z.literal("already_read_file"),
	filename: z.string(),
	content: FileContentSchema,
	displayPath: z.string().optional(),
});

const DiagnosticRangeSchema = z.object({
	start: z.object({ line: z.number(), character: z.number() }),
	end: z.object({ line: z.number(), character: z.number() }),
});

const DiagnosticItemSchema = z.object({
	message: z.string(),
	severity: z.string().optional(),
	range: DiagnosticRangeSchema.optional(),
	source: z.string().optional(),
	code: z.string().optional(),
});

const DiagnosticsAttachmentSchema = z.object({
	type: z.literal("diagnostics"),
	files: z.array(
		z.object({
			uri: z.string(),
			diagnostics: z.array(DiagnosticItemSchema),
		}),
	),
	isNew: z.boolean().optional(),
});

const InvokedSkillSchema = z.object({
	name: z.string(),
	path: z.string().optional(),
	content: z.string().optional(),
});

const InvokedSkillsAttachmentSchema = z.object({
	type: z.literal("invoked_skills"),
	skills: z.array(InvokedSkillSchema),
});

const NestedMemoryContentSchema = z.object({
	path: z.string(),
	type: z.string().optional(),
	content: z.string().optional(),
	contentDiffersFromDisk: z.boolean().optional(),
});

const NestedMemoryAttachmentSchema = z.object({
	type: z.literal("nested_memory"),
	path: z.string(),
	content: NestedMemoryContentSchema,
	displayPath: z.string().optional(),
});

const AgentListingDeltaAttachmentSchema = z.object({
	type: z.literal("agent_listing_delta"),
	addedTypes: z.array(z.string()),
	addedLines: z.array(z.string()).optional(),
	removedTypes: z.array(z.string()).optional(),
});

// Hook that failed without blocking the turn — same shape as hook_success minus
// the assembled `content`.
const HookNonBlockingErrorAttachmentSchema = z.object({
	type: z.literal("hook_non_blocking_error"),
	hookName: z.string(),
	toolUseID: z.string().optional(),
	hookEvent: z.string(),
	stderr: z.string(),
	stdout: z.string(),
	exitCode: z.number(),
	command: z.string().optional(),
	durationMs: z.number().optional(),
});

// Hook that blocked a tool; carries the message shown to the model.
const HookBlockingErrorAttachmentSchema = z.object({
	type: z.literal("hook_blocking_error"),
	hookName: z.string(),
	toolUseID: z.string().optional(),
	hookEvent: z.string(),
	blockingError: z
		.object({
			blockingError: z.string().optional(),
			command: z.string().optional(),
		})
		.passthrough(),
});

const DateChangeAttachmentSchema = z.object({
	type: z.literal("date_change"),
	newDate: z.string(),
});

const CompactFileReferenceAttachmentSchema = z.object({
	type: z.literal("compact_file_reference"),
	filename: z.string(),
	displayPath: z.string().optional(),
});

const DynamicSkillAttachmentSchema = z.object({
	type: z.literal("dynamic_skill"),
	skillDir: z.string(),
	skillNames: z.array(z.string()),
	displayPath: z.string().optional(),
});

const OpenedFileInIdeAttachmentSchema = z.object({
	type: z.literal("opened_file_in_ide"),
	filename: z.string(),
});

const SelectedLinesInIdeAttachmentSchema = z.object({
	type: z.literal("selected_lines_in_ide"),
	ideName: z.string().optional(),
	lineStart: z.number(),
	lineEnd: z.number(),
	filename: z.string(),
	content: z.string(),
	displayPath: z.string().optional(),
});

const PlanModeAttachmentSchema = z.object({
	type: z.literal("plan_mode"),
	reminderType: z.string().optional(),
	isSubAgent: z.boolean().optional(),
	planFilePath: z.string().optional(),
	planExists: z.boolean().optional(),
});

const PlanModeExitAttachmentSchema = z.object({
	type: z.literal("plan_mode_exit"),
	planFilePath: z.string().optional(),
	planExists: z.boolean().optional(),
});

const McpInstructionsDeltaAttachmentSchema = z.object({
	type: z.literal("mcp_instructions_delta"),
	addedNames: z.array(z.string()),
	addedBlocks: z.array(z.string()).optional(),
	removedNames: z.array(z.string()),
});

// --- Context attachments injected each turn (Claude Code 2.1.300+) ---

const TotalTokensReminderAttachmentSchema = z.object({
	type: z.literal("total_tokens_reminder"),
	text: z.string(),
});

const SilentTurnReminderAttachmentSchema = z.object({
	type: z.literal("silent_turn_reminder"),
	text: z.string(),
});

const DeferredToolsRecordAttachmentSchema = z.object({
	type: z.literal("deferred_tools_record"),
	entries: z.array(z.unknown()),
	toolInputCopies: z.array(z.unknown()).optional(),
});

const PromptSnapshotAttachmentSchema = z.object({
	type: z.literal("prompt_snapshot"),
	systemPrompt: z.array(z.string()),
	tools: z.array(z.unknown()).optional(),
	cliPrefix: z.string().optional(),
	contextRendering: z.string().optional(),
	reminderFold: z.boolean().optional(),
	echoWireToolInputs: z.boolean().optional(),
	systemTurns: z.boolean().optional(),
	toolChangeHeader: z.boolean().optional(),
	inlineTools: z.boolean().optional(),
	keptReminders: z.boolean().optional(),
});

const EnvironmentAttachmentSchema = z.object({
	type: z.literal("environment"),
	snapshot: z.object({
		workingDirectory: z.string(),
		isWorktree: z.boolean().optional(),
		isGitRepo: z.boolean().optional(),
		additionalWorkingDirectories: z.array(z.string()).optional(),
		platform: z.string().optional(),
		shell: z.string().optional(),
		osVersion: z.string().optional(),
		scratchpadDirectory: z.string().optional(),
	}),
	changes: z
		.array(z.object({ field: z.string(), from: z.unknown().optional() }))
		.optional(),
});

const DateAttachmentSchema = z.object({
	type: z.literal("date"),
	date: z.string(),
	changed: z.boolean().optional(),
});

const InstructionsAttachmentSchema = z.object({
	type: z.literal("instructions"),
	files: z.array(
		z.object({
			path: z.string(),
			type: z.string().optional(),
			content: z.string().optional(),
		}),
	),
	changed: z.boolean().optional(),
	reason: z.string().optional(),
});

const SessionContextAttachmentSchema = z.object({
	type: z.literal("session_context"),
	context: z.record(z.string(), z.string()),
});

const CredentialOrgAttachmentSchema = z.object({
	type: z.literal("credential_org"),
	organizationUuid: z.string(),
});

const ModelAttachmentSchema = z.object({
	type: z.literal("model"),
	identity: z.object({
		modelId: z.string(),
		marketingName: z.string().optional(),
		knowledgeCutoff: z.string().optional(),
	}),
	text: z.string(),
});

const RemoteSessionChangeAttachmentSchema = z.object({
	type: z.literal("remote_session_change"),
	url: z.string().nullable(),
	commit: z.string().optional(),
	pr: z.string().optional(),
	sendUserFileHint: z.boolean().optional(),
	managedCommit: z.boolean().optional(),
	managedPr: z.boolean().optional(),
});

const HookSystemMessageAttachmentSchema = z.object({
	type: z.literal("hook_system_message"),
	content: z.string(),
	hookName: z.string(),
	toolUseID: z.string().optional(),
	hookEvent: z.string(),
});

const AutoModeExitAttachmentSchema = z.object({
	type: z.literal("auto_mode_exit"),
	bashFirst: z.boolean().optional(),
	steerOnly: z.boolean().optional(),
});

const ReadTruncationNoticeAttachmentSchema = z.object({
	type: z.literal("read_truncation_notice"),
	banner: z.string(),
	toolUseID: z.string().optional(),
});

const ThinkingDropAttachmentSchema = z.object({
	type: z.literal("thinking_drop"),
	requestId: z.string().optional(),
	model: z.string().optional(),
	querySource: z.string().optional(),
	thinkingBlocksSent: z.number().optional(),
	thinkingTurnsSent: z.number().optional(),
	newlyDropped: z.record(z.string(), z.unknown()).optional(),
	blockHashes: z.array(z.unknown()).optional(),
	firstReportForThreadInProcess: z.boolean().optional(),
	clientChange: z.record(z.string(), z.unknown()).optional(),
});

// CronCreate tasks restored on `claude --resume`. Only empty lists observed.
const SessionCronCarryAttachmentSchema = z.object({
	type: z.literal("session_cron_carry"),
	tasks: z.array(z.unknown()),
});

const SkillMentionAttachmentSchema = z.object({
	type: z.literal("skill_mention"),
	skillName: z.string(),
});

// Named blocks a plugin injects through prompt.context (e.g. `okfBundles`).
const ContextSectionsAttachmentSchema = z.object({
	type: z.literal("context_sections"),
	sections: z.array(z.object({ name: z.string(), text: z.string() })),
});

const HookAdditionalContextAttachmentSchema = z.object({
	type: z.literal("hook_additional_context"),
	content: z.array(z.string()),
	hookName: z.string(),
	hookEvent: z.string(),
	toolUseID: z.string().optional(),
});

const LanguageAttachmentSchema = z.object({
	type: z.literal("language"),
	language: z.string().nullable(),
});

// Code Mode background events (e.g. a settled REPL eval) delivered to the model,
// each envelope an `<event …>` XML string. Only null provenance items observed.
const PollEventsAttachmentSchema = z.object({
	type: z.literal("poll_events"),
	envelopes: z.array(z.string()),
	kinds: z.array(z.string()),
	toolsUsed: z.array(z.string()).optional(),
	remainingWakeCount: z.number().optional(),
	timestamp: z.string().optional(),
	provenance: z.array(z.unknown()).optional(),
});

// Code Mode's list of connected MCP servers, injected with the prompt.
const ReplMcpServersAttachmentSchema = z.object({
	type: z.literal("repl_mcp_servers"),
	content: z.string(),
});

// Written when `claude -p` gets a slash command that doesn't exist
// (Claude Code 2.1.330). availableCommandNames is a truncated sample.
const UnknownCommandFallbackAttachmentSchema = z.object({
	type: z.literal("unknown_command_fallback"),
	commandName: z.string(),
	availableCommandNames: z.array(z.string()),
	availableCommandCount: z.number(),
});

// `claude -p --max-budget-usd` spend so far (Claude Code 2.1.330).
const BudgetUsdAttachmentSchema = z.object({
	type: z.literal("budget_usd"),
	used: z.number(),
	total: z.number(),
	remaining: z.number(),
});

// `claude -p --json-schema` result (seen in Claude Code 2.1.337).
const StructuredOutputAttachmentSchema = z.object({
	type: z.literal("structured_output"),
	data: z.unknown(),
	toolUseID: z.string(),
});

// Undocumented (Claude Code 2.1.353). The flags present vary by reminder.
const CriticalSystemReminderAttachmentSchema = z.object({
	type: z.literal("critical_system_reminder"),
	content: z.string(),
	finishedAgents: z.boolean().optional(),
	onlyAsSystemMessage: z.boolean().optional(),
	slowTurn: z.boolean().optional(),
});

const AttachmentPayloadSchema = z.discriminatedUnion("type", [
	HookSuccessAttachmentSchema,
	SkillListingAttachmentSchema,
	AsyncHookResponseAttachmentSchema,
	TaskReminderAttachmentSchema,
	CommandPermissionsAttachmentSchema,
	QueuedCommandAttachmentSchema,
	AutoModeAttachmentSchema,
	EditedTextFileAttachmentSchema,
	DeferredToolsDeltaAttachmentSchema,
	FileAttachmentSchema,
	AlreadyReadFileAttachmentSchema,
	DiagnosticsAttachmentSchema,
	InvokedSkillsAttachmentSchema,
	NestedMemoryAttachmentSchema,
	AgentListingDeltaAttachmentSchema,
	HookNonBlockingErrorAttachmentSchema,
	HookBlockingErrorAttachmentSchema,
	DateChangeAttachmentSchema,
	CompactFileReferenceAttachmentSchema,
	DynamicSkillAttachmentSchema,
	OpenedFileInIdeAttachmentSchema,
	SelectedLinesInIdeAttachmentSchema,
	PlanModeAttachmentSchema,
	PlanModeExitAttachmentSchema,
	McpInstructionsDeltaAttachmentSchema,
	TotalTokensReminderAttachmentSchema,
	SilentTurnReminderAttachmentSchema,
	DeferredToolsRecordAttachmentSchema,
	PromptSnapshotAttachmentSchema,
	EnvironmentAttachmentSchema,
	DateAttachmentSchema,
	InstructionsAttachmentSchema,
	SessionContextAttachmentSchema,
	CredentialOrgAttachmentSchema,
	ModelAttachmentSchema,
	RemoteSessionChangeAttachmentSchema,
	HookSystemMessageAttachmentSchema,
	AutoModeExitAttachmentSchema,
	ReadTruncationNoticeAttachmentSchema,
	ThinkingDropAttachmentSchema,
	SessionCronCarryAttachmentSchema,
	SkillMentionAttachmentSchema,
	ContextSectionsAttachmentSchema,
	HookAdditionalContextAttachmentSchema,
	LanguageAttachmentSchema,
	PollEventsAttachmentSchema,
	ReplMcpServersAttachmentSchema,
	UnknownCommandFallbackAttachmentSchema,
	BudgetUsdAttachmentSchema,
	StructuredOutputAttachmentSchema,
	CriticalSystemReminderAttachmentSchema,
]);

export const AttachmentEntrySchema = BaseEntrySchema.extend({
	type: z.literal("attachment"),
	parentUuid: z.string().nullable(),
	isSidechain: z.boolean(),
	attachment: AttachmentPayloadSchema,
});

// --- System entry ---

const TurnDurationSystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("turn_duration"),
	parentUuid: z.string().nullable(),
	isSidechain: z.boolean(),
	durationMs: z.number().optional(),
});

const StopHookSummarySystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("stop_hook_summary"),
	parentUuid: z.string().nullable(),
	isSidechain: z.boolean(),
	hookCount: z.number().optional(),
	hookInfos: z.array(z.record(z.string(), z.unknown())).optional(),
	hookErrors: z.array(z.unknown()).optional(),
	preventedContinuation: z.boolean().optional(),
	stopReason: z.string().optional(),
	hasOutput: z.boolean().optional(),
	level: z.string().optional(),
	toolUseID: z.string().optional(),
});

const AwaySummarySystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("away_summary"),
	content: z.string(),
	isMeta: z.boolean().optional(),
});

const InformationalSystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("informational"),
	parentUuid: z.string().nullable().optional(),
	isSidechain: z.boolean().optional(),
	content: z.string(),
	isMeta: z.boolean().optional(),
	level: z.string().optional(),
});

const ScheduledTaskFireSystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("scheduled_task_fire"),
	parentUuid: z.string().nullable().optional(),
	isSidechain: z.boolean().optional(),
	content: z.string(),
	isMeta: z.boolean().optional(),
	level: z.string().optional(),
});

const ApiErrorSystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("api_error"),
	parentUuid: z.string().nullable().optional(),
	isSidechain: z.boolean().optional(),
	level: z.string().optional(),
	error: z.record(z.string(), z.unknown()).optional(),
	retryInMs: z.number().optional(),
	retryAttempt: z.number().optional(),
	maxRetries: z.number().optional(),
});

const LocalCommandSystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("local_command"),
	parentUuid: z.string().nullable().optional(),
	isSidechain: z.boolean().optional(),
	content: z.string(),
	isMeta: z.boolean().optional(),
	level: z.string().optional(),
});

const CompactBoundarySystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("compact_boundary"),
	parentUuid: z.string().nullable().optional(),
	logicalParentUuid: z.string().nullable().optional(),
	isSidechain: z.boolean().optional(),
	content: z.string().optional(),
	isMeta: z.boolean().optional(),
	level: z.string().optional(),
	compactMetadata: z.record(z.string(), z.unknown()).optional(),
	slug: z.string().optional(),
});

const ModelRefusalNoFallbackSystemEntrySchema = BaseEntrySchema.extend({
	type: z.literal("system"),
	subtype: z.literal("model_refusal_no_fallback"),
	parentUuid: z.string().nullable().optional(),
	isSidechain: z.boolean().optional(),
	content: z.string().optional(),
	isMeta: z.boolean().optional(),
	level: z.string().optional(),
	originalModel: z.string().optional(),
	requestId: z.string().optional(),
	apiRefusalCategory: z.string().optional(),
	apiRefusalExplanation: z.string().optional(),
	refusedUserMessageUuid: z.string().optional(),
});

export const SystemEntrySchema = z.discriminatedUnion("subtype", [
	TurnDurationSystemEntrySchema,
	StopHookSummarySystemEntrySchema,
	AwaySummarySystemEntrySchema,
	InformationalSystemEntrySchema,
	ScheduledTaskFireSystemEntrySchema,
	ApiErrorSystemEntrySchema,
	LocalCommandSystemEntrySchema,
	CompactBoundarySystemEntrySchema,
	ModelRefusalNoFallbackSystemEntrySchema,
]);

// --- Other simple entry types ---

export const PermissionModeEntrySchema = z.object({
	type: z.literal("permission-mode"),
	permissionMode: z.string(),
	sessionId: z.string(),
});

export const LastPromptEntrySchema = z.object({
	type: z.literal("last-prompt"),
	lastPrompt: z.string().optional(),
	leafUuid: z.string().optional(),
	sessionId: z.string(),
});

export const FileHistorySnapshotEntrySchema = z.object({
	type: z.literal("file-history-snapshot"),
	messageId: z.string(),
	snapshot: z.object({
		messageId: z.string(),
		trackedFileBackups: z.record(z.string(), z.unknown()),
		timestamp: z.string(),
	}),
	isSnapshotUpdate: z.boolean(),
});

export const PrLinkEntrySchema = z.object({
	type: z.literal("pr-link"),
	sessionId: z.string(),
	prNumber: z.number(),
	prUrl: z.string(),
	prRepository: z.string(),
	timestamp: z.string(),
});

export const QueueOperationEntrySchema = z.object({
	type: z.literal("queue-operation"),
	operation: z.string(),
	timestamp: z.string(),
	sessionId: z.string(),
	content: z.string().optional(),
});

const WorktreeSessionSchema = z.object({
	originalCwd: z.string(),
	worktreePath: z.string(),
	worktreeName: z.string().optional(),
	worktreeBranch: z.string().optional(),
	originalBranch: z.string().optional(),
	originalHeadCommit: z.string().optional(),
	sessionId: z.string().optional(),
});

export const WorktreeStateEntrySchema = z.object({
	type: z.literal("worktree-state"),
	worktreeSession: WorktreeSessionSchema.nullable(),
	sessionId: z.string().optional(),
});

export const AgentNameEntrySchema = z.object({
	type: z.literal("agent-name"),
	agentName: z.string(),
	sessionId: z.string().optional(),
});

export const CustomTitleEntrySchema = z.object({
	type: z.literal("custom-title"),
	customTitle: z.string(),
	sessionId: z.string().optional(),
});

export const AiTitleEntrySchema = z.object({
	type: z.literal("ai-title"),
	aiTitle: z.string(),
	sessionId: z.string().optional(),
});

export const ModeEntrySchema = z.object({
	type: z.literal("mode"),
	mode: z.string(),
	sessionId: z.string().optional(),
});

// --- Session bookkeeping entries (Claude Code 2.1.300+) ---

export const FileHistoryDeltaEntrySchema = z.object({
	type: z.literal("file-history-delta"),
	messageId: z.string(),
	snapshotMessageId: z.string(),
	trackingPath: z.string(),
	backup: z.object({
		backupFileName: z.string().nullable(),
		version: z.number(),
		backupTime: z.string(),
		realParentDir: z.string().optional(),
	}),
	timestamp: z.string(),
});

export const AgentSettingEntrySchema = z.object({
	type: z.literal("agent-setting"),
	agentSetting: z.string(),
	sessionId: z.string().optional(),
});

export const AtisLatchEntrySchema = z.object({
	type: z.literal("atis-latch"),
	atis: z.string(),
	sessionId: z.string().optional(),
});

export const ToolsUsedEntrySchema = z.object({
	type: z.literal("tools-used"),
	tools: z.array(z.string()),
	sessionId: z.string().optional(),
});

export const SessionOwnerEntrySchema = z.object({
	type: z.literal("session-owner"),
	accountUuid: z.string(),
	organizationUuid: z.string(),
	sessionId: z.string().optional(),
});

export const ReplModeEntrySchema = z.object({
	type: z.literal("repl-mode"),
	replMode: z.boolean(),
	sessionId: z.string(),
});

export const FrameLinkEntrySchema = z.object({
	type: z.literal("frame-link"),
	sessionId: z.string().optional(),
	timestamp: z.string(),
	artifactCount: z.number(),
	path: z.string().optional(),
	frameUrl: z.string().optional(),
	title: z.string().optional(),
});

// Artifact bookkeeping, keyed by artifact id. Only empty threads and
// turnTimestamps lists have been observed, so their elements stay unknown.
export const ArtifactAutoreactLedgerEntrySchema = z.object({
	type: z.literal("artifact-autoreact-ledger"),
	v: z.number(),
	sessionId: z.string().optional(),
	accountUuid: z.string(),
	artifacts: z.record(
		z.string(),
		z.object({
			savedAt: z.number(),
			stampHighWater: z.string(),
			everBaselined: z.boolean(),
			everHadThreads: z.boolean(),
			turnTimestamps: z.array(z.unknown()),
			threads: z.array(z.unknown()),
		}),
	),
});

export const ArtifactCommentMonitorEntrySchema = z.object({
	type: z.literal("artifact-comment-monitor"),
	v: z.number(),
	sessionId: z.string().optional(),
	artifacts: z.record(
		z.string(),
		z.object({
			state: z.string(),
			writtenAtMs: z.number(),
			title: z.string(),
			holder: z.string().optional(),
			holderPid: z.number().optional(),
			holderJob: z.string().optional(),
			holderProcStart: z.string().optional(),
			holderPidSpace: z.string().optional(),
		}),
	),
});

export const RelocatedEntrySchema = z.object({
	type: z.literal("relocated"),
	relocatedCwd: z.string(),
	sessionId: z.string().optional(),
});

// Claude Code's own running cost estimate; each entry is a cumulative snapshot,
// so the last one in a file is the session total.
export const CostStateEntrySchema = z.object({
	type: z.literal("cost-state"),
	sessionId: z.string().optional(),
	totalCostUSD: z.number(),
	totalAPIDuration: z.number().optional(),
	totalAPIDurationWithoutRetries: z.number().optional(),
	totalToolDuration: z.number().optional(),
	totalLinesAdded: z.number().optional(),
	totalLinesRemoved: z.number().optional(),
	totalDuration: z.number().optional(),
	startTime: z.number().optional(),
	modelUsage: z.record(z.string(), z.unknown()).optional(),
	hasUnknownModelCost: z.boolean().optional(),
});

// Undocumented (Claude Code 2.1.329). Records vary in shape and carry
// unknown meaning, so only the observed id fields are named.
export const DataFlowRecordsEntrySchema = z.object({
	type: z.literal("data-flow-records"),
	v: z.number(),
	sessionId: z.string().optional(),
	records: z.array(
		z
			.object({
				event_id: z.string().optional(),
				response_id: z.string().optional(),
				tool_name: z.string().optional(),
				listed: z.array(z.string()).optional(),
			})
			.passthrough(),
	),
	snapshot: z.boolean().optional(),
});

// Undocumented (Claude Code 2.1.329), like data-flow-records.
export const DerivedFromEntrySchema = z.object({
	type: z.literal("derived-from"),
	v: z.number(),
	sessionId: z.string().optional(),
	sessions: z.array(
		z
			.object({
				type: z.string().optional(),
				id: z.string().optional(),
				via: z.string().optional(),
			})
			.passthrough(),
	),
});

export const DataFlowIncompleteEntrySchema = z.object({
	type: z.literal("data-flow-incomplete"),
	v: z.number(),
	sessionId: z.string().optional(),
	codes: z.array(z.number()),
});

export const ContinuedInEntrySchema = z.object({
	type: z.literal("continued-in"),
	continuedInSessionId: z.string(),
	sessionId: z.string().optional(),
	timestamp: z.string().optional(),
});

// API request records. Payloads are kept opaque: nothing in the viewer reads
// them yet, and their inner shape tracks the Messages API.
export const ApiRequestEntrySchema = z.object({
	type: z.literal("api-request"),
	id: z.string(),
	sessionId: z.string().optional(),
	agentId: z.string().optional(),
	timestamp: z.string().optional(),
	version: z.string().optional(),
	querySource: z.string().optional(),
	shapeHash: z.string(),
	params: z.record(z.string(), z.unknown()),
	base: z.string().optional(),
	keep: z.number().optional(),
	tail: z.array(z.string()).optional(),
	cacheControl: z.array(z.unknown()).optional(),
	requestDigest: z.string().optional(),
});

export const ApiRequestShapeEntrySchema = z.object({
	type: z.literal("api-request-shape"),
	shapeHash: z.string(),
	shape: z.record(z.string(), z.unknown()),
	sessionId: z.string().optional(),
	agentId: z.string().optional(),
	timestamp: z.string().optional(),
	version: z.string().optional(),
});

export const ApiRequestBlobEntrySchema = z.object({
	type: z.literal("api-request-blob"),
	hash: z.string(),
	message: z.record(z.string(), z.unknown()),
	sessionId: z.string().optional(),
	agentId: z.string().optional(),
});

// Undocumented (Claude Code 2.1.337), written once per API request by
// `claude -p`.
export const ApiRequestRouteEntrySchema = z.object({
	type: z.literal("api-request-route"),
	provider: z.string(),
	credential: z.string(),
	sessionId: z.string().optional(),
});

// Undocumented (Claude Code 2.1.353), written when a tool call starts. `input`
// is the tool's own input, so it stays opaque.
export const CallStartedEntrySchema = z.object({
	type: z.literal("call-started"),
	sessionId: z.string().optional(),
	timestamp: z.string(),
	toolUseId: z.string(),
	name: z.string(),
	input: z.unknown(),
	promptUuid: z.string(),
	lastRowUuid: z.string(),
});

export const BridgeSessionEntrySchema = z.object({
	type: z.literal("bridge-session"),
	bridgeSessionId: z.string(),
	lastSequenceNum: z.number().optional(),
	ownerAccountUuid: z.string().optional(),
	ownerOrganizationUuid: z.string().optional(),
	sessionId: z.string().optional(),
});

export const ForkContextRefEntrySchema = z.object({
	type: z.literal("fork-context-ref"),
	agentId: z.string().optional(),
	parentSessionId: z.string(),
	parentLastUuid: z.string().optional(),
	contextLength: z.number().optional(),
});

// --- Top-level discriminated union ---

export const SessionEntrySchema = z.discriminatedUnion("type", [
	AssistantEntrySchema,
	UserEntrySchema,
	AttachmentEntrySchema,
	PermissionModeEntrySchema,
	LastPromptEntrySchema,
	FileHistorySnapshotEntrySchema,
	PrLinkEntrySchema,
	QueueOperationEntrySchema,
	WorktreeStateEntrySchema,
	AgentNameEntrySchema,
	CustomTitleEntrySchema,
	AiTitleEntrySchema,
	ModeEntrySchema,
	FileHistoryDeltaEntrySchema,
	AgentSettingEntrySchema,
	AtisLatchEntrySchema,
	ToolsUsedEntrySchema,
	SessionOwnerEntrySchema,
	ReplModeEntrySchema,
	FrameLinkEntrySchema,
	ArtifactAutoreactLedgerEntrySchema,
	ArtifactCommentMonitorEntrySchema,
	RelocatedEntrySchema,
	CostStateEntrySchema,
	DataFlowRecordsEntrySchema,
	DerivedFromEntrySchema,
	DataFlowIncompleteEntrySchema,
	ContinuedInEntrySchema,
	ApiRequestEntrySchema,
	ApiRequestShapeEntrySchema,
	ApiRequestBlobEntrySchema,
	ApiRequestRouteEntrySchema,
	CallStartedEntrySchema,
	BridgeSessionEntrySchema,
	ForkContextRefEntrySchema,
]);

// SystemEntry uses a nested discriminatedUnion, so handle separately
export const AnyEntrySchema = z.union([SessionEntrySchema, SystemEntrySchema]);

// Synthetic entry for a line that failed JSON.parse or schema validation. It
// never comes from the log, so it has no zod schema — `parseEntries` mints it
// directly. `raw` is the untouched line so the app can re-parse it itself.
export interface ErrorEntry {
	type: "__error__";
	raw: string;
	error: string;
}

export type AssistantEntry = z.infer<typeof AssistantEntrySchema>;
export type UserEntry = z.infer<typeof UserEntrySchema>;
export type AttachmentEntry = z.infer<typeof AttachmentEntrySchema>;
export type SystemEntry = z.infer<typeof SystemEntrySchema>;
export type PermissionModeEntry = z.infer<typeof PermissionModeEntrySchema>;
export type LastPromptEntry = z.infer<typeof LastPromptEntrySchema>;
export type FileHistorySnapshotEntry = z.infer<
	typeof FileHistorySnapshotEntrySchema
>;
export type PrLinkEntry = z.infer<typeof PrLinkEntrySchema>;
export type QueueOperationEntry = z.infer<typeof QueueOperationEntrySchema>;
export type WorktreeStateEntry = z.infer<typeof WorktreeStateEntrySchema>;
export type AgentNameEntry = z.infer<typeof AgentNameEntrySchema>;
export type CustomTitleEntry = z.infer<typeof CustomTitleEntrySchema>;
export type AiTitleEntry = z.infer<typeof AiTitleEntrySchema>;
export type ModeEntry = z.infer<typeof ModeEntrySchema>;
export type CostStateEntry = z.infer<typeof CostStateEntrySchema>;
export type DataFlowRecordsEntry = z.infer<typeof DataFlowRecordsEntrySchema>;
export type DerivedFromEntry = z.infer<typeof DerivedFromEntrySchema>;
export type DataFlowIncompleteEntry = z.infer<
	typeof DataFlowIncompleteEntrySchema
>;
export type ContinuedInEntry = z.infer<typeof ContinuedInEntrySchema>;
export type AnyEntry = z.infer<typeof AnyEntrySchema> | ErrorEntry;

export interface ParsedSessionJsonl {
	entries: AnyEntry[];
}

export function parseEntries(text: string): ParsedSessionJsonl {
	const lines = text.split("\n");

	const entries: AnyEntry[] = [];

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]?.trim();
		if (!line) continue;

		let raw: unknown;
		try {
			raw = JSON.parse(line);
		} catch (error) {
			entries.push({ type: "__error__", raw: line, error: String(error) });
			continue;
		}

		const result = AnyEntrySchema.safeParse(raw);
		if (result.success) {
			entries.push(result.data);
		} else {
			entries.push({
				type: "__error__",
				raw: line,
				error: result.error.issues
					.map((iss) => `${iss.path.join(".")}: ${iss.message}`)
					.join("; "),
			});
		}
	}

	return { entries };
}
