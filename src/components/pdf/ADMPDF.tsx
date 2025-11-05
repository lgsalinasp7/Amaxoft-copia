import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';

// Estilos para el PDF
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#166099',
  },
  logo: {
    width: 80,
    height: 30,
    marginRight: 20,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#166099',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#166099',
    marginBottom: 15,
    backgroundColor: '#f0f8ff',
    padding: 10,
    borderRadius: 5,
  },
  text: {
    fontSize: 12,
    lineHeight: 1.6,
    color: '#333333',
    marginBottom: 10,
  },
  featureList: {
    marginLeft: 20,
  },
  featureItem: {
    fontSize: 12,
    lineHeight: 1.5,
    color: '#333333',
    marginBottom: 8,
  },
  highlight: {
    backgroundColor: '#e6f3ff',
    padding: 15,
    borderRadius: 5,
    marginVertical: 10,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#166099',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 10,
    color: '#666666',
    borderTopWidth: 1,
    borderTopColor: '#cccccc',
    paddingTop: 10,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 30,
    fontSize: 10,
    color: '#666666',
  },
});

export const ADMPDF: React.FC = () => {
  return (
    <Document>
      {/* Página 1 - Portada */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/amasoftLogoRec.svg" style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.title}>Gestión Empresarial ADM</Text>
            <Text style={styles.subtitle}>Sistema Integral de Gestión Administrativa</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.text}>
            Bienvenido a AMAXOFT, líder en soluciones tecnológicas empresariales con más de 25 años de experiencia. 
            Nuestro sistema de Gestión Empresarial ADM está diseñado para centralizar y optimizar todas las operaciones 
            de su empresa en una sola plataforma.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ¿Por qué elegir ADM? Centralice toda su información empresarial, mejore la toma de decisiones 
            y automatice sus procesos administrativos con nuestra solución integral.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características Principales</Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Módulo de recursos humanos completo</Text>
            <Text style={styles.featureItem}>• Gestión de inventarios avanzada</Text>
            <Text style={styles.featureItem}>• Contabilidad integrada</Text>
            <Text style={styles.featureItem}>• Reportes gerenciales personalizables</Text>
            <Text style={styles.featureItem}>• Dashboard ejecutivo en tiempo real</Text>
            <Text style={styles.featureItem}>• Gestión de proyectos</Text>
            <Text style={styles.featureItem}>• Control de presupuestos</Text>
            <Text style={styles.featureItem}>• Integración con sistemas externos</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 2 - Módulos Detallados */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Módulos del Sistema</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Recursos Humanos</Text>
          <Text style={styles.text}>
            Gestión completa del talento humano con control de nómina, horarios, vacaciones, 
            evaluaciones de desempeño y seguimiento de objetivos. Incluye módulo de reclutamiento 
            y selección integrado.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Gestión de Inventarios</Text>
          <Text style={styles.text}>
            Control total de inventarios con códigos de barras, lotes, fechas de vencimiento, 
            alertas de stock mínimo, traslados entre bodegas y reportes de rotación. 
            Compatible con lectores de códigos de barras.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Contabilidad Integrada</Text>
          <Text style={styles.text}>
            Sistema contable completo con plan de cuentas configurable, asientos automáticos, 
            conciliación bancaria, reportes financieros y cumplimiento normativo. 
            Integración total con módulos de ventas y compras.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Dashboard Ejecutivo</Text>
          <Text style={styles.text}>
            Panel de control con KPIs en tiempo real, gráficos interactivos, alertas automáticas 
            y reportes personalizables. Acceso desde cualquier dispositivo con información 
            actualizada al instante.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 3 - Beneficios y ROI */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Beneficios Empresariales</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Centralización de Información</Text>
          <Text style={styles.text}>
            Toda la información de su empresa en un solo lugar. Elimine la duplicación de datos 
            y mantenga la consistencia en todos los departamentos. Acceso inmediato a la información 
            que necesita para tomar decisiones informadas.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mejora en la Toma de Decisiones</Text>
          <Text style={styles.text}>
            Reportes en tiempo real y análisis predictivos le permiten anticipar tendencias, 
            identificar oportunidades y tomar decisiones basadas en datos reales. 
            Reduzca la incertidumbre y aumente la confianza en sus decisiones.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Automatización de Procesos</Text>
          <Text style={styles.text}>
            Automatice tareas repetitivas y reduzca errores humanos. Flujos de trabajo 
            optimizados que se adaptan a las necesidades específicas de su empresa. 
            Ahorre tiempo y recursos valiosos.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escalabilidad Empresarial</Text>
          <Text style={styles.text}>
            Crece con su empresa. El sistema se adapta a sus necesidades cambiantes, 
            desde pequeñas empresas hasta corporaciones multinacionales. 
            Arquitectura robusta y confiable.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ROI Promedio: Nuestros clientes reportan un retorno de inversión del 300% 
            en el primer año de implementación.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 4 - Implementación y Soporte */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Implementación y Soporte</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Proceso de Implementación</Text>
          <Text style={styles.text}>
            Nuestro equipo de expertos le acompañará en cada paso del proceso:
          </Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Análisis de necesidades y procesos actuales</Text>
            <Text style={styles.featureItem}>• Configuración personalizada del sistema</Text>
            <Text style={styles.featureItem}>• Migración de datos existentes</Text>
            <Text style={styles.featureItem}>• Capacitación del personal</Text>
            <Text style={styles.featureItem}>• Puesta en marcha y seguimiento</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Soporte Técnico</Text>
          <Text style={styles.text}>
            Soporte técnico especializado disponible 24/7 para garantizar el funcionamiento 
            óptimo de su sistema. Nuestro equipo de ingenieros certificados está siempre 
            disponible para resolver cualquier inconveniente.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Capacitación Continua</Text>
          <Text style={styles.text}>
            Programas de capacitación continuos para mantener a su equipo actualizado 
            con las últimas funcionalidades y mejores prácticas. Incluye webinars, 
            documentación actualizada y sesiones de consultoría.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Garantía y Mantenimiento</Text>
          <Text style={styles.text}>
            Garantía total de 12 meses en software y servicios. Mantenimiento preventivo 
            incluido con actualizaciones automáticas y mejoras continuas. 
            Su inversión está protegida.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            Tiempo de implementación: 2-4 semanas según la complejidad de su empresa.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>
    </Document>
  );
};
