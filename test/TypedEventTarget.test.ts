import { expect, test, vi } from 'vitest';
import { TypedEventTarget } from '../src';

interface EventMap {
    time: CustomEvent<number>;
}

test('dispatchTypedEvent calls the listener with the dispatched event', () => {
    const eventTarget = new TypedEventTarget<EventMap>();
    const listener = vi.fn();
    eventTarget.addEventListener('time', listener);

    const event = new CustomEvent('time', { detail: 42 });

    expect(eventTarget.dispatchTypedEvent('time', event)).toBe(true);
    expect(listener).toHaveBeenCalledExactlyOnceWith(event);
});

test('dispatchTypedEvent returns false if preventDefault was called', () => {
    const eventTarget = new TypedEventTarget<EventMap>();
    eventTarget.addEventListener('time', (e) => e.preventDefault());

    const event = new CustomEvent('time', { detail: 42, cancelable: true });

    expect(eventTarget.dispatchTypedEvent('time', event)).toBe(false);
});
