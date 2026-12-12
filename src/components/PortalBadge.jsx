import React from 'react'

// Portrait above the auth title, same set as the homepage pillar icons: a member with a key, or an agent with a house.
export default function PortalBadge({ portal = 'client' }) {
  const src = portal === 'agent' ? '/assets/images/pillar-agent.svg' : '/assets/images/pillar-member.svg'
  return (
    <>
      <style>{`.portal-badge + h4 { margin-top: 0 !important; }`}</style>
      <img className="portal-badge" src={src} alt="" width="88" height="88" style={{ display: 'block', width: 88, height: 88, margin: '0 0 10px -10px' }} />
    </>
  )
}
