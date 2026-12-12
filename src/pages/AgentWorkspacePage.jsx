import React from 'react'
import AgentFlats from '../components/agent/AgentFlats.jsx'
import AgentLayout from '../components/agent/AgentLayout.jsx'
import AgentWorkspaceShell from '../components/agent/AgentWorkspaceShell.jsx'

export default function AgentWorkspacePage() {
  return (
    <AgentLayout>
      <AgentFlats />
      <AgentWorkspaceShell />
    </AgentLayout>
  )
}
