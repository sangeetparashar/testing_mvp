import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Dashboard.css'

interface ServiceStatus {
  name: string
  url: string
  status: 'online' | 'offline' | 'checking'
  responseTime?: number
}

const Dashboard: React.FC = () => {
  const [services, setServices] = useState<ServiceStatus[]>([
    { name: 'Auth Service', url: 'http://localhost:3001/health', status: 'checking' },
    { name: 'KYC Service', url: 'http://localhost:3002/health', status: 'checking' },
    { name: 'Trade Service', url: 'http://localhost:3003/health', status: 'checking' },
    { name: 'Wallet Service', url: 'http://localhost:3004/health', status: 'checking' }
  ])

  const checkServiceStatus = async (service: ServiceStatus) => {
    const startTime = Date.now()
    try {
      const response = await axios.get(service.url, { timeout: 5000 })
      const responseTime = Date.now() - startTime
      return { status: 'online' as const, responseTime }
    } catch (error) {
      return { status: 'offline' as const, responseTime: undefined }
    }
  }

  const checkAllServices = async () => {
    const updatedServices = await Promise.all(
      services.map(async (service) => {
        const result = await checkServiceStatus(service)
        return { ...service, ...result }
      })
    )
    setServices(updatedServices)
  }

  useEffect(() => {
    checkAllServices()
    const interval = setInterval(checkAllServices, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Momento MVP Dashboard</h1>
        <button onClick={checkAllServices} className="refresh-btn">
          Refresh Status
        </button>
      </header>

      <div className="services-grid">
        {services.map((service, index) => (
          <div key={index} className={`service-card ${service.status}`}>
            <h3>{service.name}</h3>
            <div className="service-status">
              <span className={`status-indicator ${service.status}`}>
                {service.status === 'online' ? '🟢' : service.status === 'offline' ? '🔴' : '🟡'}
              </span>
              <span className="status-text">{service.status}</span>
            </div>
            {service.responseTime && (
              <div className="response-time">
                Response: {service.responseTime}ms
              </div>
            )}
            <div className="service-url">{service.url}</div>
          </div>
        ))}
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-btn" onClick={() => window.open('http://localhost:3001/health', '_blank')}>
            Test Auth Service
          </button>
          <button className="action-btn" onClick={() => window.open('http://localhost:3002/health', '_blank')}>
            Test KYC Service
          </button>
          <button className="action-btn" onClick={() => window.open('http://localhost:3003/health', '_blank')}>
            Test Trade Service
          </button>
          <button className="action-btn" onClick={() => window.open('http://localhost:3004/health', '_blank')}>
            Test Wallet Service
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard 