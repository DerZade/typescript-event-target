import { expectTypeOf, test } from 'vitest';
import { TypedEventTarget } from '../src/TypedEventTarget';

class MyEvent extends Event {
    public readonly foo = 3;
}
class MyEvent2 extends Event {
    public readonly foo2 = 3;
}

interface EventMap {
    event: Event;
    my: MyEvent;
    my2: MyEvent2;
    custom: CustomEvent<number>;
}

const eventTarget = new TypedEventTarget<EventMap>();

test('event in callback of addEventListener works with all types of events', () => {
    eventTarget.addEventListener('event', (e) => {
        expectTypeOf(e).toEqualTypeOf<Event>();
    });

    eventTarget.addEventListener('my', (e) => {
        expectTypeOf(e).toEqualTypeOf<MyEvent>();
    });

    eventTarget.addEventListener('my', (e) => {
        expectTypeOf(e).not.toEqualTypeOf<MyEvent2>();
    });

    eventTarget.addEventListener('custom', (e) => {
        expectTypeOf(e).toEqualTypeOf<CustomEvent<number>>();
    });
});

test('event in callback of removeEventListener works with all types of events', () => {
    eventTarget.removeEventListener('event', (e) => {
        expectTypeOf(e).toEqualTypeOf<Event>();
    });

    eventTarget.removeEventListener('my', (e) => {
        expectTypeOf(e).toEqualTypeOf<MyEvent>();
    });

    eventTarget.removeEventListener('custom', (e) => {
        expectTypeOf(e).toEqualTypeOf<CustomEvent<number>>();
    });
});

test('unknown event types should error', () => {
    // @ts-expect-error | This should error because 'unknown' is not included in the EventMap
    eventTarget.addEventListener('unknown', () => {});

    // @ts-expect-error | This should error because 'unknown' is not included in the EventMap
    eventTarget.removeEventListener('unknown', () => {});
});

test('non-Event types in an EventMap should error', () => {
    // @ts-expect-error  | This should error because the type of 'foo2' does not extend Event
    void new TypedEventTarget<{
        foo1: Event;
        foo2: { bar: string };
    }>();
});

test('dispatchTypedEvent only accepts correct types', () => {
    expectTypeOf(eventTarget.dispatchTypedEvent<'event'>).toEqualTypeOf<
        (_type: 'event', e: Event) => boolean
    >();

    expectTypeOf(eventTarget.dispatchTypedEvent<'my'>).toEqualTypeOf<
        (_type: 'my', e: MyEvent) => boolean
    >();

    expectTypeOf(eventTarget.dispatchTypedEvent<'custom'>).toEqualTypeOf<
        (_type: 'custom', e: CustomEvent<number>) => boolean
    >();

    // @ts-expect-error | This should error because the event types don't match
    eventTarget.dispatchTypedEvent('my', new MyEvent2('my2'));

    // @ts-expect-error | This should error because 'unknown' is not included in the EventMap
    eventTarget.dispatchTypedEvent('unknown', new Event('unknown'));
});
