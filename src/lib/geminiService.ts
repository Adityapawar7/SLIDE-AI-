export {
  generatePresentation,
  synthesizeBespokePresentation,
  refineSpeakerNotes,
  rewriteSlideContent,
  generateAIImage,
  parseDocumentFileClientSide,
  ingestUrlContent,
  runSlideCopilotTransform,
  type GeneratePresentationOptions,
  type GenerateImageOptions,
  type GenerateImageResult,
  type IngestedDocumentResult,
  type SlideCopilotAction,
} from '@/api/generate';
export {
  AI_ENGINE_OPTIONS,
  type AIModelEngine,
} from '@/store/slideStore';
