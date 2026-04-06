export interface SagaStep{
    name: string
    execute(): Promise<boolean>
    compensate(): Promise<void>
}