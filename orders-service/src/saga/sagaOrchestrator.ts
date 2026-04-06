import { SagaStep } from "./sagaStep";

export class SagaOrchestrator{
    private steps: SagaStep[]
    private executeSteps: SagaStep[]

    constructor(steps: SagaStep[]){
        this.steps = steps
        this.executeSteps = []
    }

    public async execute(){
        for (const step of this.steps) {
            try {
                console.log(`[Saga] Ejecutando: ${step.name}`)
                const success = await step.execute()
                if (!success){
                    throw new Error(`Fallo en ${step.name}`)
                }

                this.executeSteps.push(step)
            } catch (error) {
                console.error('[Saga] Error detectado. Iniciando la compensación...')
                await this.compensate()
                throw error
            }
        }
    }

    private async compensate(){
        for (const steps of this.executeSteps.reverse()) {
            await steps.compensate()
        }
    }
}