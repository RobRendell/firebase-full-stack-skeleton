// Used to give function definitions a branded type - see https://egghead.io/blog/using-branded-types-in-typescript
declare const functionDefinitionBrand: unique symbol;

// This is a bit of Typescript slight-of-hand. We're defining a type to associate the function name (a string constant)
// with the type of its input Data and its return Result. The FirebaseFunctionDefinition type is a string with some
// optional extra fields, but we're never going to actually assign or read those fields, we're just going to use their
// types.

export type FirebaseFunctionDefinition<Name extends string, Data, Result> = Name & {
    __data?: Data;
    __result?: Result;
    [functionDefinitionBrand]: 'functionDefinition';
};

// Helper function to build the definition with the appropriate types. It's a curried function because unfortunately,
// Typescript can't infer some generics (Name) while others are explicit (Data and Result).
export function defineFunction<Data, Result>() {
    return <Name extends string>(name: Name) => (name as FirebaseFunctionDefinition<Name, Data, Result>);
}