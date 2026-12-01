package model

import (
	"slices"

	"github.com/QuantumNous/new-api/constant"
	"github.com/QuantumNous/new-api/setting/ratio_setting"
)

// endpointPool keeps the first channel's preference order. An empty intersection
// is a real result, even when more channels are added later.
type endpointPool struct {
	firstChannel int
	multiple     bool
	types        []constant.EndpointType
}

func (p endpointPool) intersect(other endpointPool) endpointPool {
	if other.firstChannel == 0 {
		return p
	}
	if p.firstChannel == 0 {
		return other
	}
	common := make([]constant.EndpointType, 0, len(p.types))
	for _, endpoint := range p.types {
		if slices.Contains(other.types, endpoint) {
			common = append(common, endpoint)
		}
	}
	p.types = common
	p.multiple = p.multiple || other.multiple || p.firstChannel != other.firstChannel
	return p
}

type modelChannelEndpoints struct {
	all    endpointPool
	groups map[string]endpointPool
}

func (m modelChannelEndpoints) supportsInAnyGroup(endpoint constant.EndpointType) bool {
	for _, group := range m.groups {
		if slices.Contains(group.types, endpoint) {
			return true
		}
	}
	return false
}

func (m modelChannelEndpoints) forGroups(groups []string) endpointPool {
	if groups == nil {
		return m.all
	}
	var pool endpointPool
	for _, group := range groups {
		pool = pool.intersect(m.groups[group])
	}
	return pool
}

// VisibleEndpointTypes narrows a pricing row to its displayed routing groups.
func (p Pricing) VisibleEndpointTypes(groups []string) []constant.EndpointType {
	if p.channelEndpoints.groups == nil {
		return p.SupportedEndpointTypes
	}
	return p.channelEndpoints.forGroups(groups).types
}

// PooledModelAcceptsEndpoint checks the same group and naming fallback as
// channel selection, before protocol filters can remove an incompatible member.
// Dedicated routes continue to use their native adaptor or task plugin.
func PooledModelAcceptsEndpoint(name string, groups []string, endpoint constant.EndpointType) bool {
	GetPricing()
	modelSupportEndpointsLock.RLock()
	defer modelSupportEndpointsLock.RUnlock()
	var pool endpointPool
	normalized := ratio_setting.RoutingMatchModelName(name)
	for _, group := range groups {
		local := modelSupportEndpoints[name].groups[group]
		if local.firstChannel == 0 && normalized != name {
			local = modelSupportEndpoints[normalized].groups[group]
		}
		pool = pool.intersect(local)
	}
	return !pool.multiple || slices.Contains(pool.types, endpoint)
}
