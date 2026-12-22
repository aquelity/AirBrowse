import { describe, expect, it } from 'vitest';
import {
  CAPSULE_HOST_ATTR,
  CAPSULE_HOST_ID,
  buildCapsuleMountScript,
  buildCapsuleRemoveScript,
  buildCapsuleUpdateScript,
  buildCapsuleVisibilityScript,
} from './takeover-capsule.js';

describe('takeover-capsule (AB-060)', () => {
  it('builds a Shadow DOM isolated mount script with overlay marker and rolling counter', () => {
    const script = buildCapsuleMountScript({
      savedTokens: 1250,
      lang: 'zh-CN',
      showDetach: true,
    });
    expect(script).toContain(CAPSULE_HOST_ID);
    expect(script).toContain(CAPSULE_HOST_ATTR);
    expect(script).toContain('attachShadow');
    expect(script).toContain('requestAnimationFrame');
    expect(script).toContain('1250');
    expect(script).toContain('zh-CN');
    expect(script).toContain('__airbrowseCapsuleAction');
    expect(() => new Function(script)).not.toThrow();
  });

  it('builds valid update, visibility, and remove scripts', () => {
    const updateScript = buildCapsuleUpdateScript(3400, 620, 'en');
    expect(updateScript).toContain('3400');
    expect(updateScript).toContain('620');
    expect(() => new Function(updateScript)).not.toThrow();

    const hideScript = buildCapsuleVisibilityScript(false);
    const showScript = buildCapsuleVisibilityScript(true);
    expect(hideScript).toContain(CAPSULE_HOST_ID);
    expect(showScript).toContain(CAPSULE_HOST_ID);
    expect(() => new Function(hideScript)).not.toThrow();
    expect(() => new Function(showScript)).not.toThrow();

    const removeScript = buildCapsuleRemoveScript();
    expect(removeScript).toContain(CAPSULE_HOST_ID);
    expect(() => new Function(removeScript)).not.toThrow();
  });
});
