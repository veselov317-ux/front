export interface Note{
    id: number
    title: string
    description: string
    status: string
    category_id: number
    requester_id: number
    assignedAgent_id: number
    created_at: Date
    updated_at: Date
}