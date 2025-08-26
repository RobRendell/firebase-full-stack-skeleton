import type {FirebaseApp} from '@firebase/app';
import type {ListenOptions, Query, QueryConstraint, QueryConstraintType, Unsubscribe} from '@firebase/database';
import {query} from '@firebase/database';
import type {Database, DatabaseReference, DataSnapshot, TransactionOptions} from 'firebase/database';
import {
    child as firebaseChild,
    push as firebasePush,
    ref as firebaseRef,
    set as firebaseSet,
    type TransactionResult
} from 'firebase/database';
import type {ChildOfDynamicStringKey, ParentPath, TypeOfPathField, ValidPath} from 'skeleton-common';

// ============= Types =============

export type TypedDatabase<Base> = Database & {__base?: Base};

export interface TypedQuery<Base, Path extends string, S = never> extends Query {
    ref: TypedDatabaseReference<Base, Path, S>;
}

export interface TypedDatabaseReference<Base, Path extends string, S = never> extends Omit<DatabaseReference, keyof Query>, TypedQuery<Base, Path, S> {
    parent: Path extends '' ? null : TypedDatabaseReference<Base, ParentPath<Path>>;
    root: TypedDatabaseReference<Base, ''>;
}

export interface TypedDataSnapshot<Base, Path extends string> extends DataSnapshot {
    child<ChildPath extends ValidPath<TypeOfPathField<Base, Path>>>(path: ChildPath): TypedDataSnapshot<Base, `${Path}/${ChildPath}`>;
    forEach(action: (a: TypedExistingDataSnapshot<Base, `${Path}/${string}`>) => boolean | void): boolean;
    ref: TypedDatabaseReference<Base, Path>;
    exists(this: TypedDataSnapshot<Base, Path>): this is TypedExistingDataSnapshot<Base, Path>;
    val(): TypeOfPathField<Base, Path> | null;

    key: string | null;
}

export interface TypedExistingDataSnapshot<Base, Path extends string> extends TypedDataSnapshot<Base, Path> {
    val(): TypeOfPathField<Base, Path>;
    key: string;
}

export type TypedThenableReference<Base, Path extends string> = TypedDatabaseReference<Base, Path>
    & {key: string}
    & Promise<TypedDatabaseReference<Base, Path>>;

export interface TypedTransactionResult<Base, Path extends string> extends TransactionResult {
    snapshot: TypedDataSnapshot<Base, Path>;
}

interface TypedQueryConstraint<ConstraintType extends QueryConstraintType, ValueType = unknown, ChildPath extends string | never = never> extends QueryConstraint {
    __valueType?: ValueType;
    __childPathType?: ChildPath;
    readonly type: ConstraintType;
}

type PrimitiveType<S> = S extends string | number | boolean | null ? S : never

// ============= Wrappers =============

export function ref<Base, Path extends ValidPath<Base> | undefined>(
    db: TypedDatabase<Base>,
    path?: Path
) {
    return firebaseRef(db, path) as TypeOfPathField<Base, Path extends undefined ? '' : Path> extends void
        ? never
        : TypedDatabaseReference<Base, Path extends undefined ? '' : Path>;
}

export function child<Base, Path extends string, ChildPath extends string & ValidPath<TypeOfPathField<Base, Path>>>(
    parent: TypedDatabaseReference<Base, Path>,
    path: ChildPath
) {
    return firebaseChild(parent, path) as TypedDatabaseReference<Base, `${Path}/${ChildPath}`>;
}

export function push<Base, Path extends string>(
    parent: TypedDatabaseReference<Base, Path>,
    value: ChildOfDynamicStringKey<TypeOfPathField<Base, Path>>
) {
    return firebasePush(parent, value) as TypeOfPathField<Base, `${Path}/${string}`> extends void
        ? never : TypedThenableReference<Base, `${Path}/${string}`>;
}

export type ServerTimestampValue = {
    '.sv': 'timestamp';
    readonly __isServerTimestamp: unique symbol;
};

// Timestamps are numbers in the RTDB, but can be set to a special sentinel value returned by the function
// `serverTimestamp()`, so handle the case that value can be ServerTimestampValue for any number value in the DB.
export async function set<Base, Path extends string>(
    ref: TypedDatabaseReference<Base, Path>,
    value: TypeOfPathField<Base, Path> extends number ? (ServerTimestampValue | number) : TypeOfPathField<Base, Path>
) {
    return firebaseSet(ref, value);
}

// ============= Query builder =============

class QueryBuilder<Base, Path extends string, S = unknown> {
    readonly query: TypedQuery<Base, Path>;
    constraints: QueryConstraint[] = [];

    constructor(query: TypedQuery<Base, Path>) {
        this.query = query;
    }

    with<T extends QueryConstraintType, ChildPath extends ValidPath<TypeOfPathField<Base, `${Path}/${string}`>> | never>(constraint: TypedQueryConstraint<T, S, ChildPath>) {
        this.constraints.push(constraint);
        return this as unknown as
            T extends 'orderByKey' ? QueryBuilder<Base, Path, string>
                : T extends 'orderByValue' ? QueryBuilder<Base, Path, TypeOfPathField<Base, Path>>
                    : T extends 'orderByPriority' ? QueryBuilder<Base, Path, string | number | null>
                        : T extends 'orderByChild' ? TypeOfPathField<Base, `${Path}/${string}/${ChildPath}`> extends void
                                ? never
                                : QueryBuilder<Base, Path, TypeOfPathField<Base, `${Path}/${string}/${ChildPath}`>>
                            : QueryBuilder<Base, Path, S>;
    }

    toQuery() {
        return query(this.query, ...this.constraints);
    }
}

/**
 * Builds a query to the Realtime Database through chained calls to `with`, concluding with a call to `toQuery`.
 */
export function queryBuilder<Base, Path extends string>(query: TypedQuery<Base, Path>) {
    return new QueryBuilder(query);
}

// ============= Overrides =============

// Augment the function signatures of the 'firebase/database' module.
declare module 'firebase/database' {

    export function getDatabase<Base>(app: FirebaseApp): TypedDatabase<Base>;

    export function ref<Base, Path extends string | undefined>(
        db: TypedDatabase<Base>,
        path?: Path
    ): TypeOfPathField<Base, Path extends undefined ? '' : Path> extends void
        ? never
        : TypedDatabaseReference<Base, Path extends undefined ? '' : Path>;

    export function get<Base, Path extends string>(ref: TypedDatabaseReference<Base, Path>): Promise<TypedDataSnapshot<Base, Path>>;

    export function serverTimestamp(): ServerTimestampValue;

    export function onChildAdded<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        callback: (snapshot: TypedExistingDataSnapshot<Base, `${Path}/${string}`>, previousChildKey?: string | null) => void
    ): Unsubscribe;

    export function onChildChanged<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        callback: (snapshot: TypedExistingDataSnapshot<Base, `${Path}/${string}`>, previousChildKey?: string | null) => void
    ): Unsubscribe;

    export function onChildMoved<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        callback: (snapshot: TypedExistingDataSnapshot<Base, `${Path}/${string}`>, previousChildKey?: string | null) => void
    ): Unsubscribe;

    export function onChildRemoved<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        callback: (snapshot: TypedExistingDataSnapshot<Base, `${Path}/${string}`>) => void
    ): Unsubscribe;

    export function onValue<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        callback: (snapshot: TypedDataSnapshot<Base, Path>) => void,
        cancelCallback?: (error: Error) => unknown,
        listenOptions?: ListenOptions
    ): Unsubscribe;
    export function onValue<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        callback: (snapshot: TypedDataSnapshot<Base, Path>) => void,
        listenOptions: ListenOptions
    ): Unsubscribe;

    export function push<Base, Path extends string, T>(
        parent: TypedDatabaseReference<Base, Path>,
        value: T
    ): T extends ChildOfDynamicStringKey<TypeOfPathField<Base, Path>>
        ? TypedThenableReference<Base, `${Path}/${string}`>
        : never;

    export function set<Base, Path extends string, T>(
        ref: TypedDatabaseReference<Base, Path>,
        value: T
    ): T extends TypeOfPathField<Base, Path>
        ? Promise<void>
        : never;

    export function child<Base, Path extends string, ChildPath extends string>(
        parent: TypedDatabaseReference<Base, Path>,
        path: ChildPath
    ): TypeOfPathField<Base, `${Path}/${ChildPath}`> extends void
        ? never
        : TypedDatabaseReference<Base, `${Path}/${ChildPath}`>;

    export function runTransaction<Base, Path extends string>(
        ref: TypedDatabaseReference<Base, Path>,
        update: (currentValue: TypeOfPathField<Base, Path> | null) => TypeOfPathField<Base, Path> | null | undefined,
        options?: TransactionOptions
    ): Promise<TypedTransactionResult<Base, Path>>;

    export function startAt<S>(value: PrimitiveType<S | null>, key?: string): TypedQueryConstraint<'startAt', S>;
    export function startAfter<S>(value: PrimitiveType<S | null>, key?: string): TypedQueryConstraint<'startAfter', S>;
    export function equalTo<S>(value: PrimitiveType<S | null>, key?: string): TypedQueryConstraint<'equalTo', S>;
    export function endAt<S>(value: PrimitiveType<S | null>, key?: string): TypedQueryConstraint<'endAt', S>;
    export function endBefore<S>(value: PrimitiveType<S | null>, key?: string): TypedQueryConstraint<'endBefore', S>;

    export function orderByKey(): TypedQueryConstraint<'orderByKey'>;
    export function orderByValue(): TypedQueryConstraint<'orderByValue'>;
    export function orderByPriority(): TypedQueryConstraint<'orderByPriority'>;
    export function orderByChild<ChildPath extends string>(path: ChildPath): TypedQueryConstraint<'orderByChild', unknown, ChildPath>;

    export function limitToFirst(): TypedQueryConstraint<'limitToFirst'>;
    export function limitToLast(): TypedQueryConstraint<'limitToLast'>;

}
