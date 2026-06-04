import { describe, expect, it, vi } from 'vitest'

import { createDashScopeProvider } from '../dashscope/dashscopeProvider'

describe('createDashScopeProvider', () => {
  it('derives Bailian compatible-api reranks endpoint for reranking', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({
        results: [{ index: 1, relevance_score: 0.9 }]
      })
    )

    const provider = createDashScopeProvider({
      apiKey: 'test-key',
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1/',
      fetch: fetchMock
    })

    const model = provider.rerankingModel('gte-rerank-v2')
    const result = await model.doRerank({
      query: 'query',
      documents: {
        type: 'text',
        values: ['alpha', 'beta']
      },
      topN: 1
    })

    expect(fetchMock).toHaveBeenCalledWith(
      'https://dashscope.aliyuncs.com/compatible-api/v1/reranks',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          model: 'gte-rerank-v2',
          query: 'query',
          documents: ['alpha', 'beta'],
          top_n: 1
        })
      })
    )
    expect(result.ranking).toEqual([{ index: 1, relevanceScore: 0.9 }])
  })

  it('keeps custom hosts when deriving the rerank endpoint', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({
        results: [{ index: 0, relevance_score: 0.8 }]
      })
    )

    const provider = createDashScopeProvider({
      apiKey: 'test-key',
      baseURL: 'https://proxy.example.com/compatible-mode/v1/',
      fetch: fetchMock
    })

    await provider.rerankingModel('gte-rerank-v2').doRerank({
      query: 'query',
      documents: { type: 'text', values: ['alpha'] }
    })

    expect(fetchMock).toHaveBeenCalledWith('https://proxy.example.com/compatible-api/v1/reranks', expect.any(Object))
  })
})
