import type { VRM } from '@pixiv/three-vrm';
import type { AvatarExpression } from './AvatarStore';

export const EXPRESSION_MAP: Record<AvatarExpression, Record<string, number>> = {
  neutral: {
    neutral: 1.0,
    happy: 0.0,
    relaxed: 0.0,
    surprised: 0.0,
    sad: 0.0,
    angry: 0.0,
  },
  smile: {
    neutral: 0.2,
    happy: 0.8,
    relaxed: 0.2,
    surprised: 0.0,
  },
  concern: {
    neutral: 0.3,
    sad: 0.7,
    happy: 0.0,
  },
  thinking: {
    neutral: 0.5,
    sad: 0.3,
    surprised: 0.2,
  },
  confident: {
    neutral: 0.4,
    happy: 0.5,
    relaxed: 0.3,
  },
  happy: {
    happy: 1.0,
    relaxed: 0.3,
  },
  greeting: {
    happy: 0.7,
    neutral: 0.3,
    relaxed: 0.2,
  },
  listening: {
    neutral: 0.8,
    relaxed: 0.2,
  },
  professional: {
    neutral: 0.9,
    happy: 0.1,
  },
};

/**
 * Smoothly updates the VRM's facial expression blendshapes.
 * Interpolates coefficients towards the target expression.
 */
export function updateExpressions(vrm: VRM, target: AvatarExpression, lerpFactor = 0.1) {
  const expressionManager = vrm.expressionManager;
  if (!expressionManager) return;

  const targetWeights = EXPRESSION_MAP[target] || EXPRESSION_MAP.neutral;

  // Clear or interpolate all keys in current manager
  // In three-vrm v1, expressionManager.expressions contains the registered shapes
  const expressions = expressionManager.expressions;
  
  for (const expression of expressions) {
    const name = expression.name;
    const targetVal = targetWeights[name] !== undefined ? targetWeights[name] : 0.0;
    const currentVal = expressionManager.getValue(name) ?? 0;
    // Smooth transition
    const nextVal = currentVal + (targetVal - currentVal) * lerpFactor;
    expressionManager.setValue(name, nextVal);
  }
}
